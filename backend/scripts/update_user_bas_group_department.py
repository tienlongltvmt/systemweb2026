import xmlrpc.client
import sys

# python3.9 <script_path> <url_include_https://> <db_name> <username> <password>

url = sys.argv[1]
db = sys.argv[2]
username = sys.argv[3]
password = sys.argv[4]

common = xmlrpc.client.ServerProxy('{}/xmlrpc/2/common'.format(url))
version = common.version()
uid = common.authenticate(db, username, password, {})
models = xmlrpc.client.ServerProxy('{}/xmlrpc/2/object'.format(url))

employee_ids = models.execute_kw(db, uid, password, 'hr.employee', 'search', [[]])
total_record = len(employee_ids)

print('found {} employee'.format(total_record))


start_index = 0
limit = 100

while start_index < total_record:
    to_execute_ids = employee_ids[start_index: start_index + limit]
    start_index += limit

    print('execute records {}'.format(to_execute_ids))

    models.execute_kw(db, uid, password, 'hr.employee', 'update_user_bas_group_department', [to_execute_ids])
