from tests.conftest import authorization


EMPLOYEE_PASSWORD = "employee-boundary-password"


def create_employee(client, admin_tokens, email: str):
    response = client.post(
        "/api/v1/users/",
        json={
            "fio": "Boundary employee",
            "email": email,
            "password": EMPLOYEE_PASSWORD,
            "role_name": "Сотрудник",
        },
        headers=authorization(admin_tokens["access_token"]),
    )
    assert response.status_code == 201, response.text
    return response.json()


def login_employee(client, email: str) -> dict[str, str]:
    response = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": EMPLOYEE_PASSWORD},
    )
    assert response.status_code == 200, response.text
    return authorization(response.json()["access_token"])


def test_refresh_rejects_malformed_token(client):
    response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": "not-a-jwt"},
    )

    assert response.status_code == 401


def test_refresh_rejects_access_token(client, admin_tokens):
    response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": admin_tokens["access_token"]},
    )

    assert response.status_code == 401


def test_employee_cannot_read_another_employee_progress(client, admin_tokens):
    first = create_employee(client, admin_tokens, "first-boundary@example.com")
    second = create_employee(client, admin_tokens, "second-boundary@example.com")
    first_headers = login_employee(client, "first-boundary@example.com")

    response = client.get(
        f"/api/v1/users/{second['id']}/progress",
        headers=first_headers,
    )

    assert response.status_code == 403


def test_employee_cannot_list_all_users(client, admin_tokens):
    create_employee(client, admin_tokens, "list-boundary@example.com")
    employee_headers = login_employee(client, "list-boundary@example.com")

    response = client.get("/api/v1/users/", headers=employee_headers)

    assert response.status_code == 403


def test_admin_cannot_block_themselves(client, admin_tokens):
    profile = client.get(
        "/api/v1/auth/me",
        headers=authorization(admin_tokens["access_token"]),
    )
    assert profile.status_code == 200

    response = client.post(
        f"/api/v1/users/{profile.json()['id']}/block",
        headers=authorization(admin_tokens["access_token"]),
    )

    assert response.status_code == 400


def test_unknown_assignment_and_material_return_not_found(client, admin_tokens):
    create_employee(client, admin_tokens, "resource-boundary@example.com")
    employee_headers = login_employee(client, "resource-boundary@example.com")

    assignment_response = client.get(
        "/api/v1/assignments/999999",
        headers=employee_headers,
    )
    material_response = client.get(
        "/api/v1/materials/999999",
        headers=employee_headers,
    )

    assert assignment_response.status_code == 404
    assert material_response.status_code == 404
