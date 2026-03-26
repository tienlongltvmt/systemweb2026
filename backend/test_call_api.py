import requests
import os

BASE_URL = 'http://localhost:8069'
TOKEN = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IkpZaEFjVFBNWl9MWDZEQmxPV1E3SG4wTmVYRSIsImtpZCI6IkpZaEFjVFBNWl9MWDZEQmxPV1E3SG4wTmVYRSJ9.eyJhdWQiOiJodHRwczovL2FuYWx5c2lzLndpbmRvd3MubmV0L3Bvd2VyYmkvYXBpIiwiaXNzIjoiaHR0cHM6Ly9zdHMud2luZG93cy5uZXQvNWZhY2Y2MTktMzg5Yi00Y2Q1LWEyYmQtYzc5ZjQ5ZThiMTYzLyIsImlhdCI6MTc1NDQ5MDE2MywibmJmIjoxNzU0NDkwMTYzLCJleHAiOjE3NTQ0OTQxMDUsImFjY3QiOjAsImFjciI6IjEiLCJhaW8iOiJBVVFBdS84WkFBQUFFY0ViYjZiS0QrbWlPQ09mK3kyMzViM3BQbndLM1VkU01CYXZ0SmZEV3BueXBQTDFnMVNMdVhSbkNYeExQOGFiUFlSZ2hJR1FXa2JlRDcrcHNMODl4QT09IiwiYW1yIjpbInB3ZCJdLCJhcHBpZCI6IjZlYjc1NzNkLTkyMmItNDZiMy05MjIyLWJiYjMzNjcyZDlhYiIsImFwcGlkYWNyIjoiMCIsImlkdHlwIjoidXNlciIsImlwYWRkciI6IjQyLjExMy42MS4xNjMiLCJuYW1lIjoiRGV2ZWxvcGVyIiwib2lkIjoiM2QxNGE2NWYtNzc0MS00N2RhLWI0ODgtMWRjMzQ0ZWYyYWQyIiwicHVpZCI6IjEwMDMyMDA0RjJGRTE0QjEiLCJyaCI6IjEuQVhJQUdmYXNYNXM0MVV5aXZjZWZTZWl4WXdrQUFBQUFBQUFBd0FBQUFBQUFBQUJ5QUU5eUFBLiIsInNjcCI6IlJlcG9ydC5SZWFkLkFsbCIsInNpZCI6IjAwN2E0MGY5LWMyMGQtMmI4ZC1hNGE1LWIxMTE2Y2RkNTA1MyIsInNpZ25pbl9zdGF0ZSI6WyJrbXNpIl0sInN1YiI6ImVRZTdKQmgxckM2eXFQVTg5TGJqTTVfSWVWdTJiLWZJNHhwR2M4cVlCRjQiLCJ0aWQiOiI1ZmFjZjYxOS0zODliLTRjZDUtYTJiZC1jNzlmNDllOGIxNjMiLCJ1bmlxdWVfbmFtZSI6InBhcnRuZXItZGV2MDNAZXVyb3dpbmRvdy1ob2xkaW5nLmNvbSIsInVwbiI6InBhcnRuZXItZGV2MDNAZXVyb3dpbmRvdy1ob2xkaW5nLmNvbSIsInV0aSI6IkVBMGQ0aFBWQ2tlTjRUdW1uYUNaQUEiLCJ2ZXIiOiIxLjAiLCJ3aWRzIjpbImI3OWZiZjRkLTNlZjktNDY4OS04MTQzLTc2YjE5NGU4NTUwOSJdLCJ4bXNfZnRkIjoiUS1hdjBXeXN1Tl8xcUtVaHhkakV3ZDBjT3g1SzlFZVdPRFVyQlRmbl9oUUJZWE5wWVhOdmRYUm9aV0Z6ZEMxa2MyMXoiLCJ4bXNfaWRyZWwiOiIxIDYifQ.D7ikxrrMCj8UKTOBB6jz2qW2MaVO1xNTwaFLPqz038KPvlwwzQN03n4gTpT0mYLNE7mC4ApGntSfHBMTaIxVOX-bwgLB1UVkEAA5tA7oyiQnS7__LmLIld0_yF1jeMDrzgXSzwiRtNdMmAQif-kIrqzFxqlDTNNum4njAty1Aiwp4Dgt3Siu0zQ55LJXjx0zEZ1FBgVrIQjCfMQpnq-OM-zBbR6GUOYmZG6530M1ukji0DU8_y9aVVt3vn5H4J7Q-Wuvfw7JJi-m9V4T2graP-vzscIuUGcACTvC9c5F0UgcJHmU-PwxRw4EfHh2moZAaEUckkVYaBCrO-SoTWW8gA'
RECORD_ID = 6
SAVE_DIR = os.path.expanduser('~/Desktop')  # lưu ra Desktop, đổi nếu cần


def download_report():
    url = f'{BASE_URL}/api/v2/common/download/kpi.report.month.main/export_report_detail'

    response = requests.post(
        url,
        headers={
            'Authorization': f'Bearer {TOKEN}',
        },
        data={                  # form-data / x-www-form-urlencoded
            'record_id': RECORD_ID,
        },
        stream=True,
    )

    print(f'Status code : {response.status_code}')
    print(f'Content-Type: {response.headers.get("Content-Type")}')

    content_type = response.headers.get('Content-Type', '')

    # Nếu trả về JSON → có lỗi
    if 'application/json' in content_type or 'text/html' in content_type:
        print('❌ Lỗi từ server:')
        print(response.text)
        return

    # Lấy tên file từ header Content-Disposition
    disposition = response.headers.get('Content-Disposition', '')
    file_name = 'report.xlsx'
    if 'filename=' in disposition:
        file_name = disposition.split('filename=')[-1].strip().strip('"').strip("'")

    save_path = os.path.join(SAVE_DIR, file_name)
    with open(save_path, 'wb') as f:
        for chunk in response.iter_content(chunk_size=8192):
            if chunk:
                f.write(chunk)

    size_kb = os.path.getsize(save_path) / 1024
    print(f'✅ Đã lưu: {save_path}  ({size_kb:.1f} KB)')


if __name__ == '__main__':
    download_report()