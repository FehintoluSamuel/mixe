import json
import os
import re
import subprocess
import sys
import time
from http.cookiejar import CookieJar
from pathlib import Path
from urllib import error, request

BASE = os.environ.get("BASE_URL", "http://localhost:5131")
ART = Path(__file__).parent / "artifacts"
ART.mkdir(exist_ok=True)
SENSITIVE_KEYS = {
    "accesstoken",
    "authorization",
    "cookie",
    "cookies",
    "newpassword",
    "password",
    "set-cookie",
    "token",
}


def parse_connection_string(value):
    parts = {}
    for part in value.split(";"):
        if "=" in part:
            key, val = part.split("=", 1)
            parts[key.strip().lower()] = val.strip()
    host = parts.get("host")
    database = parts.get("database")
    user = parts.get("username")
    pwd = parts.get("password")
    if not all((host, database, user)):
        raise SystemExit("invalid DSN")
    ssl = parts.get("ssl mode", "require").lower().replace(" ", "")
    cb = parts.get("channel binding", "require").lower()
    return f"postgresql://{user}:{pwd}@{host}/{database}?sslmode={ssl}&channel_binding={cb}"


def load_dsn():
    from_env = os.environ.get("AUTH_TEST_DSN")
    if from_env:
        return from_env

    from_connection_string = os.environ.get("ConnectionStrings__Default")
    if from_connection_string:
        return parse_connection_string(from_connection_string.strip().strip('"').strip("'"))

    env_path = Path(__file__).resolve().parents[2] / ".env"
    for line in env_path.read_text().splitlines():
        if line.startswith("ConnectionStrings__Default="):
            value = line.split("=", 1)[1].strip().strip('"').strip("'")
            return parse_connection_string(value)
    raise SystemExit("missing DSN")


DSN = load_dsn()


def psql(sql):
    result = subprocess.run(
        ["psql", DSN, "-t", "-A", "-F", "\t", "-c", sql],
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        return {"error": (result.stderr or result.stdout)[-500:]}
    lines = [line for line in result.stdout.strip().splitlines() if line.strip()]
    return {"lines": lines}


def latest_outbox_body(email):
    out = psql(f'select "Body" from email_outbox where "Recipient"=\'{email}\' order by "CreatedAtUtc" desc limit 1;')
    return out.get("lines", [""])[0] if out.get("lines") else ""


def outbox_count(email):
    result = psql(f'select count(*) from email_outbox where "Recipient"=\'{email}\';')
    lines = result.get("lines", ["0"])
    return int(lines[0]) if lines else 0


def wait_for_new_outbox_body(email, previous, timeout=20):
    for _ in range(timeout):
        body = latest_outbox_body(email)
        if body and body != previous:
            return body
        time.sleep(0.5)
    return latest_outbox_body(email)


def extract_code(body):
    found = re.search(r"verification code is <strong>(\d{6})</strong>", body)
    return found.group(1) if found else None


def extract_token(body):
    found = re.search(r'token=([^"&<]+)', body)
    return found.group(1) if found else None


def cleanup(email):
    user = f"(select \"Id\" from users where \"Email\" = '{email}')"
    psql(f'delete from audit_events where "ActorUserId" = {user} or "EntityId" = {user};')
    psql(f'delete from email_outbox where "Recipient" = \'{email}\';')
    for table in (
        "email_verification_otps",
        "email_verification_tokens",
        "password_reset_tokens",
        "oauth_exchange_tokens",
        "user_sessions",
        "user_claims",
        "user_logins",
        "user_roles",
        "user_tokens",
    ):
        psql(f'delete from {table} where "UserId" = {user};')
    psql(f'delete from users where "Email" = \'{email}\';')


def redact(value, key=None):
    lowered = key.lower() if isinstance(key, str) else ""
    if lowered in SENSITIVE_KEYS:
        if lowered == "cookies" and isinstance(value, dict):
            return {name: "<redacted>" for name in value}
        return "<redacted>"
    if isinstance(value, dict):
        return {name: redact(item, name) for name, item in value.items()}
    if isinstance(value, list):
        return [redact(item) for item in value]
    if isinstance(value, str):
        text = re.sub(r'([?&#;]token=)[^"&\s<]+', r"\1<redacted>", value)
        text = re.sub(r'(mixe_refresh_token=)[^;,\s"]+', r"\1<redacted>", text)
        text = re.sub(r"\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b", "<jwt-redacted>", text)
        return text
    return value


def save(name, obj):
    (ART / name).write_text(json.dumps(redact(obj), indent=2, default=str))


def rec(results, n, scenario, expected, actual, ok, notes=""):
    results.append(
        {
            "n": n,
            "scenario": scenario,
            "expected": expected,
            "actual": actual,
            "result": "PASS" if ok else "FAIL",
            "notes": notes,
        }
    )


class Client:
    def __init__(self):
        self.jar = CookieJar()
        self.opener = request.build_opener(request.HTTPCookieProcessor(self.jar))

    def post(self, path, payload=None, headers=None):
        data = None
        h = {"Content-Type": "application/json"}
        if headers:
            h.update(headers)
        if payload is not None:
            data = json.dumps(payload).encode()
        req = request.Request(BASE + path, data=data, headers=h, method="POST")
        return self._do(req)

    def get(self, path, headers=None):
        req = request.Request(BASE + path, headers=headers or {}, method="GET")
        return self._do(req)

    def _do(self, req):
        try:
            resp = self.opener.open(req, timeout=20)
            body = resp.read().decode()
            status = resp.status
            hdrs = dict(resp.headers)
        except error.HTTPError as exc:
            body = exc.read().decode()
            status = exc.code
            hdrs = dict(exc.headers)
        except Exception as exc:
            return {"status": 0, "body": str(exc), "headers": {}, "cookies": self.cookies()}
        try:
            parsed = json.loads(body) if body else None
        except Exception:
            parsed = body
        return {"status": status, "body": parsed, "headers": hdrs, "cookies": self.cookies()}

    def cookies(self):
        return {item.name: item.value for item in self.jar}


def wait_for_api():
    probe = Client()
    for _ in range(60):
        response = probe.get("/health/live")
        if response["status"] == 200:
            return True
        time.sleep(1)
    return False


def main():
    if not wait_for_api():
        raise SystemExit(f"API not reachable at {BASE}")

    results = []
    ts = int(time.time())
    email = f"authsec_{ts}@example.com"
    otp_email = f"authotp_{ts}@example.com"
    resend_email = f"authresend_{ts}@example.com"
    password = "StrongPass123!"
    display = "Auth Sec"
    s = Client()

    try:
        cleanup(email)
        cleanup(otp_email)
        cleanup(resend_email)

        r = s.post("/api/v1/auth/register", {"email": email, "password": password, "displayName": display})
        save("01_register.json", r)
        ok = r["status"] == 202 and isinstance(r["body"], dict) and "id" in r["body"]
        rec(results, 1, "Register valid user", "202 + user id", f"{r['status']}", ok)

        r = s.post("/api/v1/auth/register", {"email": email, "password": password, "displayName": display})
        save("02_duplicate_register.json", r)
        rec(results, 2, "Duplicate registration", "400 validation error", f"{r['status']}", r["status"] == 400)

        r = s.post("/api/v1/auth/login", {"email": email, "password": password, "rememberMe": False})
        save("03_login_unverified.json", r)
        rec(results, 3, "Login before verification", "403", f"{r['status']}", r["status"] == 403)

        r = s.post("/api/v1/auth/login", {"email": email, "password": "WrongPass123!", "rememberMe": False})
        save("04_wrong_password.json", r)
        rec(results, 4, "Wrong password login", "401", f"{r['status']}", r["status"] == 401)

        r = s.post(
            "/api/v1/auth/login",
            {"email": f"nope_{ts}@example.com", "password": "WrongPass123!", "rememberMe": False},
        )
        save("05_nonexistent.json", r)
        rec(results, 5, "Non-existent user login", "401 no enumeration", f"{r['status']}", r["status"] == 401)

        verification_body = latest_outbox_body(email)
        token = extract_token(verification_body)
        save("00_token_lookup.json", {"found": bool(token), "has_body": bool(verification_body)})

        r = s.post("/api/v1/auth/verify-email", {"email": email, "token": "bad-token"})
        save("06_wrong_verify_token.json", r)
        rec(results, 6, "Verify wrong token", "400", f"{r['status']}", r["status"] == 400)

        if token:
            r = s.post("/api/v1/auth/verify-email", {"email": email, "token": token})
            save("07_verify_correct.json", r)
            rec(results, 7, "Verify correct token", "200", f"{r['status']}", r["status"] == 200)
        else:
            save("07_verify_correct.json", {"status": None, "body": "token not found"})
            rec(results, 7, "Verify correct token", "200", "token not found", False, "could not extract token")

        if token:
            r = s.post("/api/v1/auth/verify-email", {"email": email, "token": token})
            save("08_reuse_verify_token.json", r)
            rec(results, 8, "Reuse verification token", "400", f"{r['status']}", r["status"] == 400)
        else:
            rec(results, 8, "Reuse verification token", "400", "skipped", False, "no token")

        login = Client()
        r = login.post("/api/v1/auth/login", {"email": email, "password": password, "rememberMe": False})
        save("09_login_success.json", r)
        access = r["body"].get("accessToken") if isinstance(r["body"], dict) else None
        remember_me = r["body"].get("rememberMe") if isinstance(r["body"], dict) else None
        has_cookie = "mixe_refresh_token" in login.cookies()
        rec(
            results,
            9,
            "Login success after verify",
            "200 + access token + refresh cookie + rememberMe=false",
            f"{r['status']} token={bool(access)} cookie={has_cookie} rememberMe={remember_me}",
            r["status"] == 200 and bool(access) and has_cookie and remember_me is False,
        )

        r = login.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access}"})
        save("10_me_valid.json", r)
        rec(results, 10, "/me with valid access token", "200 profile", f"{r['status']}", r["status"] == 200)

        bad = (access or "")[:-2] + ("A" if (access or "").endswith("B") else "B")
        r = login.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {bad}"})
        save("11_me_tampered.json", r)
        rec(results, 11, "/me with tampered token", "401", f"{r['status']}", r["status"] == 401)

        r = login.post("/api/v1/auth/refresh")
        save("12_refresh_no_csrf.json", r)
        rec(results, 12, "Refresh without CSRF header", "403", f"{r['status']}", r["status"] == 403)

        r = login.post("/api/v1/auth/refresh", headers={"X-Requested-With": "fetch"})
        save("13_refresh_wrong_csrf.json", r)
        rec(results, 13, "Refresh with wrong CSRF header", "403", f"{r['status']}", r["status"] == 403)

        old_cookie = login.cookies().get("mixe_refresh_token")
        r = login.post("/api/v1/auth/refresh", headers={"X-Requested-With": "XMLHttpRequest"})
        save("14_refresh_ok.json", r)
        new_access = r["body"].get("accessToken") if isinstance(r["body"], dict) else None
        new_cookie = login.cookies().get("mixe_refresh_token")
        rec(
            results,
            14,
            "Refresh with CSRF header",
            "200 + rotated token/cookie",
            f"{r['status']} rotated={bool(old_cookie and new_cookie and old_cookie != new_cookie)}",
            r["status"] == 200
            and bool(new_access)
            and bool(old_cookie and new_cookie and old_cookie != new_cookie),
        )

        req = request.Request(
            BASE + "/api/v1/auth/refresh",
            data=b"{}",
            headers={
                "Content-Type": "application/json",
                "X-Requested-With": "XMLHttpRequest",
                "Cookie": f"mixe_refresh_token={old_cookie}",
            },
            method="POST",
        )
        try:
            resp = request.urlopen(req, timeout=20)
            body = resp.read().decode()
            status = resp.status
            hdrs = dict(resp.headers)
        except error.HTTPError as exc:
            body = exc.read().decode()
            status = exc.code
            hdrs = dict(exc.headers)
        try:
            parsed = json.loads(body) if body else None
        except Exception:
            parsed = body
        r = {"status": status, "body": parsed, "headers": hdrs, "cookies": {}}
        save("15_reuse_old_refresh.json", r)
        rec(results, 15, "Reuse old refresh cookie", "401 family revoked", f"{r['status']}", r["status"] == 401)

        r = login.post("/api/v1/auth/refresh", headers={"X-Requested-With": "XMLHttpRequest"})
        save("16_refresh_after_reuse.json", r)
        rec(results, 16, "Refresh after reuse detection", "401", f"{r['status']}", r["status"] == 401)

        login2 = Client()
        r = login2.post("/api/v1/auth/login", {"email": email, "password": password, "rememberMe": False})
        save("17a_login_for_logout.json", r)
        access2 = r["body"].get("accessToken") if isinstance(r["body"], dict) else None

        r = login2.post("/api/v1/auth/logout")
        save("17_logout_no_csrf.json", r)
        rec(results, 17, "Logout without CSRF header", "403", f"{r['status']}", r["status"] == 403)

        r = login2.post("/api/v1/auth/logout", headers={"X-Requested-With": "XMLHttpRequest"})
        save("18_logout_ok.json", r)
        cleared = "mixe_refresh=;" in str(r.get("headers", {})).lower() or login2.cookies().get(
            "mixe_refresh_token"
        ) in (None, "")
        rec(results, 18, "Logout with CSRF header", "200 + cookie cleared", f"{r['status']} cleared={cleared}", r["status"] == 200)

        r = login2.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access2}"})
        save("19_me_after_logout.json", r)
        rec(results, 19, "Old access token after logout", "401 sid revoked", f"{r['status']}", r["status"] == 401)

        r = Client().post("/api/v1/auth/google/exchange", {"code": "totally-invalid-code"})
        save("20_google_invalid_code.json", r)
        rec(results, 20, "Google exchange invalid code", "400", f"{r['status']}", r["status"] == 400)

        remember_client = Client()
        r = remember_client.post(
            "/api/v1/auth/login",
            {"email": email, "password": password, "rememberMe": True},
        )
        save("21_login_remember_me.json", r)
        remember_value = r["body"].get("rememberMe") if isinstance(r["body"], dict) else None
        rec(
            results,
            21,
            "Login with rememberMe=true",
            "200 + rememberMe=true",
            f"{r['status']} rememberMe={remember_value}",
            r["status"] == 200 and remember_value is True,
        )

        user = f"(select \"Id\" from users where \"Email\" = '{email}')"
        audit_rows = psql(
            f'select "Action", "MetadataJson" from audit_events '
            f'where "ActorUserId" = {user} order by "CreatedAtUtc";'
        ).get("lines", [])
        audits = []
        for row in audit_rows:
            parts = row.split("\t", 1)
            if len(parts) == 2:
                audits.append((parts[0], parts[1]))
        actions = [action for action, _ in audits]
        login_audit = any(
            action == "auth.login" and '"rememberMe":false' in metadata
            for action, metadata in audits
        )
        refresh_audit = any(
            action == "auth.refresh" and '"familyId"' in metadata and '"rememberMe":false' in metadata
            for action, metadata in audits
        )
        logout_audit = any(
            action == "auth.logout" and '"familyId"' in metadata and '"rememberMe":false' in metadata
            for action, metadata in audits
        )
        reuse_audit = any(
            action == "auth.refresh_reuse_revoked_family" and '"familyId"' in metadata
            for action, metadata in audits
        )
        audit_ok = login_audit and refresh_audit and logout_audit and reuse_audit
        save("22_auth_audits.json", {"actions": actions, "ok": audit_ok})
        rec(
            results,
            22,
            "Auth audit records rememberMe and family revocation",
            "login/refresh/logout/reuse audit metadata",
            f"login={login_audit} refresh={refresh_audit} logout={logout_audit} reuse={reuse_audit}",
            audit_ok,
        )

        expected_ttl = os.environ.get("EMAIL_VERIFICATION_TTL_MINUTES", "1440")
        ttl_ok = f"expires in {expected_ttl} minutes" in verification_body
        save("23_verification_ttl.json", {"expected_minutes": expected_ttl, "found": ttl_ok})
        rec(
            results,
            23,
            "Verification email states configured TTL",
            f"expires in {expected_ttl} minutes",
            f"found={ttl_ok}",
            ttl_ok,
        )

        otp_password = "OtpPass123!"
        r = s.post(
            "/api/v1/auth/register",
            {"email": otp_email, "password": otp_password, "displayName": display},
        )
        save("24_otp_register.json", r)
        rec(results, 24, "Register OTP user", "202", f"{r['status']}", r["status"] == 202)

        otp_body = wait_for_new_outbox_body(otp_email, "")
        otp_code = extract_code(otp_body)
        otp_fallback_token = extract_token(otp_body)
        otp_email_ok = bool(otp_code and otp_fallback_token)
        save(
            "25_otp_email_check.json",
            {"code_found": bool(otp_code), "fallback_found": bool(otp_fallback_token)},
        )
        rec(
            results,
            25,
            "Verification email contains OTP and fallback link",
            "6-digit code + token link",
            f"code={bool(otp_code)} link={bool(otp_fallback_token)}",
            otp_email_ok,
        )

        wrong_code = "111111" if otp_code != "111111" else "222222"
        r = s.post("/api/v1/auth/verify-email-otp", {"email": otp_email, "code": wrong_code})
        save("26_wrong_otp.json", r)
        rec(results, 26, "Verify wrong OTP", "400", f"{r['status']}", r["status"] == 400)

        if otp_code:
            r = s.post("/api/v1/auth/verify-email-otp", {"email": otp_email, "code": otp_code})
        else:
            r = {"status": 0, "body": "code not found", "headers": {}, "cookies": {}}
        save("27_correct_otp.json", r)
        rec(results, 27, "Verify correct OTP", "200", f"{r['status']}", r["status"] == 200)

        if otp_code:
            r = s.post("/api/v1/auth/verify-email-otp", {"email": otp_email, "code": otp_code})
        else:
            r = {"status": 0, "body": "code not found", "headers": {}, "cookies": {}}
        save("28_reuse_otp.json", r)
        rec(results, 28, "Reuse OTP", "400", f"{r['status']}", r["status"] == 400)

        if otp_fallback_token:
            r = s.post(
                "/api/v1/auth/verify-email",
                {"email": otp_email, "token": otp_fallback_token},
            )
        else:
            r = {"status": 0, "body": "token not found", "headers": {}, "cookies": {}}
        save("29_fallback_after_otp.json", r)
        rec(
            results,
            29,
            "Fallback link after OTP verification",
            "400",
            f"{r['status']}",
            r["status"] == 400,
        )

        resend_password = "ResendPass123!"
        r = s.post(
            "/api/v1/auth/register",
            {"email": resend_email, "password": resend_password, "displayName": display},
        )
        save("30_resend_register.json", r)
        rec(results, 30, "Register resend user", "202", f"{r['status']}", r["status"] == 202)

        resend_body = wait_for_new_outbox_body(resend_email, "")
        old_code = extract_code(resend_body)
        old_token = extract_token(resend_body)
        psql(
            f"update email_verification_otps set \"LastSentAtUtc\" = now() - interval '2 minutes' "
            f"where \"UserId\" = (select \"Id\" from users where \"Email\" = '{resend_email}');"
        )
        r = s.post("/api/v1/auth/resend-verification", {"email": resend_email})
        save("29_resend.json", r)
        new_body = wait_for_new_outbox_body(resend_email, resend_body)
        new_code = extract_code(new_body)
        new_token = extract_token(new_body)

        old_code_status = 0
        old_token_status = 0
        if old_code:
            old_code_status = s.post(
                "/api/v1/auth/verify-email-otp",
                {"email": resend_email, "code": old_code},
            )["status"]
        if old_token:
            old_token_status = s.post(
                "/api/v1/auth/verify-email",
                {"email": resend_email, "token": old_token},
            )["status"]
        invalidation_ok = (
            r["status"] == 202
            and bool(new_code and new_token)
            and old_code_status == 400
            and old_token_status == 400
        )
        save(
            "31_resend_invalidation.json",
            {
                "resend_status": r["status"],
                "old_otp_status": old_code_status,
                "old_link_status": old_token_status,
                "new_code_found": bool(new_code),
                "new_link_found": bool(new_token),
            },
        )
        rec(
            results,
            31,
            "Resend invalidates old OTP and fallback link",
            "202 + old code/link rejected + new code/link issued",
            f"status={r['status']} old_code={old_code_status} old_link={old_token_status}",
            invalidation_ok,
        )

        count_before_cooldown = outbox_count(resend_email)
        r = s.post("/api/v1/auth/resend-verification", {"email": resend_email})
        time.sleep(1)
        count_after_cooldown = outbox_count(resend_email)
        cooldown_ok = r["status"] == 202 and count_before_cooldown == count_after_cooldown
        save(
            "32_resend_cooldown.json",
            {
                "status": r["status"],
                "before": count_before_cooldown,
                "after": count_after_cooldown,
            },
        )
        rec(
            results,
            32,
            "Resend cooldown suppresses a second email",
            "202 + no new outbox row",
            f"status={r['status']} before={count_before_cooldown} after={count_after_cooldown}",
            cooldown_ok,
        )

        psql(
            f"update email_verification_otps set \"ExpiresAtUtc\" = now() - interval '1 minute' "
            f"where \"UserId\" = (select \"Id\" from users where \"Email\" = '{resend_email}') "
            f"and \"UsedAtUtc\" is null;"
        )
        if new_code:
            r = s.post("/api/v1/auth/verify-email-otp", {"email": resend_email, "code": new_code})
        else:
            r = {"status": 0, "body": "code not found", "headers": {}, "cookies": {}}
        save("33_expired_otp.json", r)
        rec(results, 33, "Expired OTP", "400", f"{r['status']}", r["status"] == 400)

        psql(
            f"update email_verification_otps set \"LastSentAtUtc\" = now() - interval '2 minutes' "
            f"where \"UserId\" = (select \"Id\" from users where \"Email\" = '{resend_email}');"
        )
        r = s.post("/api/v1/auth/resend-verification", {"email": resend_email})
        fresh_body = wait_for_new_outbox_body(resend_email, new_body)
        fresh_code = extract_code(fresh_body)
        fresh_token = extract_token(fresh_body)

        if fresh_code:
            r = s.post("/api/v1/auth/verify-email-otp", {"email": resend_email, "code": fresh_code})
        else:
            r = {"status": 0, "body": "code not found", "headers": {}, "cookies": {}}
        save("34_fresh_otp.json", r)
        rec(results, 34, "Fresh OTP after expiry", "200", f"{r['status']}", r["status"] == 200)

        if fresh_code:
            r = s.post("/api/v1/auth/verify-email-otp", {"email": resend_email, "code": fresh_code})
        else:
            r = {"status": 0, "body": "code not found", "headers": {}, "cookies": {}}
        save("35_reuse_fresh_otp.json", r)
        rec(results, 35, "Reuse fresh OTP", "400", f"{r['status']}", r["status"] == 400)

        if fresh_token:
            r = s.post(
                "/api/v1/auth/verify-email",
                {"email": resend_email, "token": fresh_token},
            )
        else:
            r = {"status": 0, "body": "token not found", "headers": {}, "cookies": {}}
        save("36_fallback_after_fresh_otp.json", r)
        rec(
            results,
            36,
            "Fallback link after fresh OTP verification",
            "400",
            f"{r['status']}",
            r["status"] == 400,
        )

        resend_user = f"(select \"Id\" from users where \"Email\" = '{resend_email}')"
        otp_audit_rows = psql(
            f'select "Action" from audit_events where "ActorUserId" = {resend_user};'
        ).get("lines", [])
        otp_audit_ok = (
            "auth.email_otp_failed" in otp_audit_rows
            and "auth.email_otp_verified" in otp_audit_rows
        )
        save("37_otp_audits.json", {"actions": otp_audit_rows, "ok": otp_audit_ok})
        rec(
            results,
            37,
            "OTP audit records failure and success",
            "auth.email_otp_failed + auth.email_otp_verified",
            f"found={otp_audit_ok}",
            otp_audit_ok,
        )

        reset_password = "ResetPass123!"
        r = s.post("/api/v1/auth/forgot-password", {"email": otp_email})
        save("38_forgot_password_otp_user.json", r)
        reset_body = wait_for_new_outbox_body(otp_email, otp_body)
        reset_token = extract_token(reset_body)
        reset_link_only = bool(reset_token) and "verification code is" not in reset_body.lower()
        save(
            "38_password_reset_email_check.json",
            {"token_found": bool(reset_token), "no_otp": "verification code is" not in reset_body.lower()},
        )
        rec(
            results,
            38,
            "Password reset stays link-based",
            "202 + reset link + no OTP",
            f"status={r['status']} link={bool(reset_token)} no_otp={'verification code is' not in reset_body.lower()}",
            r["status"] == 202 and reset_link_only,
        )

        r = s.post(
            "/api/v1/auth/reset-password",
            {
                "email": otp_email,
                "token": reset_token,
                "newPassword": reset_password,
            },
        )
        save("39_password_reset.json", r)
        rec(results, 39, "Password reset still works", "200", f"{r['status']}", r["status"] == 200)
    finally:
        cleanup(email)
        cleanup(otp_email)
        cleanup(resend_email)

    passed = sum(1 for item in results if item["result"] == "PASS")
    save("summary.json", {"passed": passed, "total": len(results), "results": results})
    print(f"PASSED={passed}/{len(results)}")
    for item in results:
        print(f"{item['n']:02d} {item['result']} {item['actual']} | {item['scenario']}")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
