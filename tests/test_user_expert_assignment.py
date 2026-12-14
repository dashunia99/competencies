from tests.conftest import authorization


def test_admin_can_create_update_and_clear_employee_expert(client, admin_tokens):
    headers = authorization(admin_tokens["access_token"])
    expert = client.post(
        "/api/v1/users/",
        json={
            "fio": "Технический эксперт",
            "email": "expert-assignment@example.com",
            "password": "expert-assignment-password",
            "role_name": "Эксперт",
        },
        headers=headers,
    )
    assert expert.status_code == 201, expert.text

    employee = client.post(
        "/api/v1/users/",
        json={
            "fio": "Сотрудник",
            "email": "employee-assignment@example.com",
            "password": "employee-assignment-password",
            "role_name": "Сотрудник",
            "expert_id": expert.json()["id"],
        },
        headers=headers,
    )
    assert employee.status_code == 201, employee.text
    assert employee.json()["expert_id"] == expert.json()["id"]
    assert employee.json()["expert_name"] == "Технический эксперт"

    replacement_expert = client.post(
        "/api/v1/users/",
        json={
            "fio": "Резервный эксперт",
            "email": "replacement-expert@example.com",
            "password": "replacement-expert-password",
            "role_name": "Эксперт",
        },
        headers=headers,
    )
    assert replacement_expert.status_code == 201, replacement_expert.text

    reassigned = client.patch(
        f"/api/v1/users/{employee.json()['id']}",
        json={"expert_id": replacement_expert.json()["id"]},
        headers=headers,
    )
    assert reassigned.status_code == 200, reassigned.text
    assert reassigned.json()["expert_id"] == replacement_expert.json()["id"]
    assert reassigned.json()["expert_name"] == "Резервный эксперт"

    listed_users = client.get("/api/v1/users/", headers=headers)
    assert listed_users.status_code == 200, listed_users.text
    listed_employee = next(
        item for item in listed_users.json() if item["id"] == employee.json()["id"]
    )
    assert listed_employee["expert_name"] == "Резервный эксперт"

    updated = client.patch(
        f"/api/v1/users/{employee.json()['id']}",
        json={"expert_id": None},
        headers=headers,
    )
    assert updated.status_code == 200, updated.text
    assert updated.json()["expert_id"] is None
    assert updated.json()["expert_name"] is None


def test_admin_cannot_assign_employee_as_expert(client, admin_tokens):
    headers = authorization(admin_tokens["access_token"])
    employee = client.post(
        "/api/v1/users/",
        json={
            "fio": "Сотрудник без эксперта",
            "email": "employee-no-expert@example.com",
            "password": "employee-no-expert-password",
            "role_name": "Сотрудник",
        },
        headers=headers,
    )
    assert employee.status_code == 201, employee.text

    another_employee = client.post(
        "/api/v1/users/",
        json={
            "fio": "Назначаемый сотрудник",
            "email": "employee-target@example.com",
            "password": "employee-target-password",
            "role_name": "Сотрудник",
        },
        headers=headers,
    )
    assert another_employee.status_code == 201, another_employee.text

    response = client.patch(
        f"/api/v1/users/{another_employee.json()['id']}",
        json={"expert_id": employee.json()["id"]},
        headers=headers,
    )
    assert response.status_code == 400
    assert "активного пользователя с ролью" in response.json()["detail"]
