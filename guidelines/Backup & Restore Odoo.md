# Backup & Restore Odoo

## Backup & Restore Data from Old Pod to New Pod:

| Steps 	| Dev Env 	| Prod Env 	|
|---	|---	|---	|
| Gọi vào bash của K8S Pod (nằm trên AKS cũ) 	| kubectl exec -n dev --stdin --tty odoo-889d99564-xdrwh -- /bin/bash 	| kubectl exec -n production --stdin --tty {CURRENT_POD_NAME} -- /bin/bash 	|
| Backup DB/Filestore từ trong Source Pod 	| curl -F 'master_pwd=9jw6-5kzx-by73' -F 'name=sz_dev' -F 'backup_format=zip' -o /tmp/sz_dev.$(date +%F).zip http://localhost:8069/web/database/backup 	| curl -F 'master_pwd=1q9p-70ro-utxz' -F 'name=sz_production' -F 'backup_format=zip' -o /tmp/sz_production.$(date +%F).zip http://localhost:8069/web/database/backup 	|
| Tải file từ source pod về local 	| kubectl cp -n dev odoo-889d99564-xdrwh:tmp/sz_dev.2021-09-05.zip ./sz_dev.2021-09-05.zip 	| kubectl cp -n production {CURRENT_POD_NAME}:tmp/{BACKUP_FILENAME} ./{BACKUP_FILENAME} 	|

* Đổi kubeconfig sang AKS mới

| Steps 	| Dev Env 	| Prod Env 	|
|---	|---	|---	|
| Copy file từ local vào Destination Pod 	|  	| kubectl cp -n production ./{BACKUP_FILENAME} {NEW_POD_NAME}:/tmp/ 	|
| Gọi vào bash của K8S Pod (nằm trên AKS mới) 	|  	| kubectl exec -n production --stdin --tty {NEW_POD_NAME} -- /bin/bash 	|
| Restore DB/Filestore từ file đã copy 	|  	| curl -F 'master_pwd={NEW_MASTER_PASSWORD}' -F backup_file=@/tmp/{BACKUP_FILENAME} -F 'copy=true' -F 'name=sz_production' http://localhost:8069/web/database/restore 	|
| Chọn DB 	|  	| https://sz.com.vn/web/database/selector 	|