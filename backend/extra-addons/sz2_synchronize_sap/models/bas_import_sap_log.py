from odoo import fields, models, api, _
import requests
from requests.auth import HTTPBasicAuth
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT
from datetime import datetime, timedelta
import json
import logging
import pytz
import odoo
import re

IMPORT_BATCH_SIZE = 100


class BasImportSapLog(models.Model):
    _name = 'bas.import.sap.log'
    _description = 'Bas Import Sap Log'

    name = fields.Selection([
        ('department', 'Phòng ban'),
        ('position', 'Vị trí'),
        ('job', 'Chức danh'),
        ('employee', 'Nhân viên')
    ], string='Loại', readonly=True)
    log = fields.Text(string='Log')
    state = fields.Selection([('succeed', 'Thành công'), ('failure', 'Thất bại')], string='Trạng thái', readonly=True, default='succeed')


class DailySAPSyncLog(models.Model):
    _name = 'daily.sap.sync.log'
    _description = 'Daily Sap Sync Log'
    _order = 'create_date desc'

    name = fields.Selection([
        ('department', 'Department'),
        ('position', 'Position'), # Chức vụ/ vị trí công việc
        ('employee', 'Employee'),
        ('job', 'Job'), # Chức danh
    ], string='Type', readonly=True, required=True)
    from_date = fields.Date('From date')
    to_date = fields.Date()
    log = fields.Text(string='Log', copy=False)
    state = fields.Selection([('draft', 'Draft'),('succeed', 'Successfully'), ('failure', 'Failure'), ('cancel', 'Cancel')],
                             string='State', readonly=True, default='draft', required=True)
    result_length = fields.Integer(copy=False, string='Record count')
    note = fields.Char(copy=False)
    queue_ids = fields.One2many('sap.update.queue', 'log_id', 'Queue')
    in_queue = fields.Boolean(default=False, copy=False)
    queue_job_ids = fields.One2many(compute='get_queue_job_ids', comodel_name='queue.job', string='Queue jobs')
    code = fields.Char(string='Code')

    def get_queue_job_ids(self):
        for rec in self:
            func_strings = []

            for queue in rec.queue_ids:
                func_strings.append('sap.update.queue({},).action_run()'.format(queue.id))

            domain = [('func_string', 'in', func_strings)]
            queue_job_ids = self.env['queue.job'].search(domain).ids
            rec.queue_job_ids = [(6, False, queue_job_ids)]

    @api.model
    def action_daily_cron(self):
        action_type_selection = self._fields['name'].selection
        action_types = [selection[0] for selection in action_type_selection]

        local_today_datetime = datetime.now(pytz.timezone(self.env.user.tz or 'Asia/Ho_Chi_Minh'))
        local_today_date = local_today_datetime.strftime(DEFAULT_SERVER_DATE_FORMAT)

        local_yesterday_datetime = local_today_datetime + timedelta(days=-1)
        local_yesterday_date = local_yesterday_datetime.strftime(DEFAULT_SERVER_DATE_FORMAT)

        for action_type in action_types:
            vals = {
                'from_date': local_yesterday_date,
                'to_date': local_today_date,
                'name': action_type,
            }
            record = self.create(vals)
            record.action_run()

    def action_run(self):
        self.ensure_one()

        from_date = self.from_date and self.from_date.strftime('%Y%m%d') or False
        to_date = self.to_date and self.to_date.strftime('%Y%m%d') or False

        if self.name == 'department':
            self.in_queue = True
            res = self.get_sap_all_department(from_date, to_date)

        if self.name == 'position':
            self.in_queue = True
            res = self.get_sap_all_position(from_date, to_date)

        if self.name == 'employee':
            self.in_queue = True
            res = self.get_sap_all_employee(from_date, to_date)

        if self.name == 'job':
            self.in_queue = True
            res = self.get_sap_all_job(from_date, to_date)

    def action_cancel(self):
        self.ensure_one()

        if self.state in ('draft', 'failure'):
            self.state = 'cancel'

    def try_done(self):
        self.ensure_one()
        if not self.queue_ids:
            return

        queue_jobs = self.queue_ids

        draft_queue = queue_jobs.filtered(lambda r: r.state == 'draft')
        if draft_queue:
            return

        failure_queue = self.queue_ids.filtered(lambda r: r.state == 'failure')
        if failure_queue:
            self.state = 'failure'
            return

        self.state = 'succeed'

    def get_data_from_sap_to_api(self, employee_code, from_date=False, to_date=False, res_val=None):
        if not res_val:
            res_val = {
                'state': 'succeed',
                'name': 'employee',
                'log': ''
            }
        check_api = True
        try:
            user_name = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_user')
            password = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_pass')
            auth = HTTPBasicAuth(username=user_name,
                                 password=password)

            # http_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.sap_hcm_http_proxy')
            # https_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.sap_hcm_https_proxy')
            #
            # proxyDict = {
            #     "http": http_proxy,
            #     "https": https_proxy,
            # }

            post_data = {
                "Header": {
                    "Pernr": employee_code.strip() if employee_code else "",
                    "Stat2": "",
                    "Orgeh": "",
                    "FromDate": from_date or "19900101",
                    "ToDate": to_date or "99990101",
                }
            }

            employee_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.employee_sap_url')
            headers = {
                'Content-type': 'application/json',
            }
            # req = requests.post(employee_sap_url, auth=auth, data=json.dumps(post_data), headers=headers,
            #                     proxies=proxyDict)
            req = requests.post(employee_sap_url, auth=auth, data=json.dumps(post_data), headers=headers)
            result = req.raise_for_status()
            sap_data = req.json()
            return check_api, sap_data

        except Exception as e:
            check_api = False
            res_val['state'] = 'failure'
            res_val['log'] = odoo.tools.exception_to_unicode(e)
            return check_api, res_val

    def get_sap_all_employee(self, from_date=False, to_date=False):
        res = {
            'state': 'succeed',
            'name': 'employee',
            'log': ''
        }
        if self.code:
            code_input = self.code
            sap_data = []
            list_code = re.split(r',|/\*', code_input)
            for code_emp in list_code:
                check_api, data_json = self.get_data_from_sap_to_api(code_emp, from_date=from_date, to_date=to_date,
                                                                     res_val=res)
                if not check_api:
                    self.write(res)
                    return res
                sap_data.append(data_json.get('Items', list()))
        else:
            check_api, data_json = self.get_data_from_sap_to_api(self.code, from_date=from_date, to_date=to_date,
                                                                res_val=res)
            sap_data = data_json.get('Items', list())
            if not check_api:
                self.write(res)
                return res

        if not self:
            record = self.create({
                'from_date': from_date or "1990-01-01",
                'to_date': to_date or "9999-01-01",
                'name': 'employee',
            })
            record.sync_employee_sap(sap_data)
        else:
            self.sync_employee_sap(sap_data)
        return res

    def get_sap_all_department(self, from_date=False, to_date=False):
        res = {
            'name': 'department',
            'state': 'succeed',
            'log': '',
        }

        try:
            user_name = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_user')
            password = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_pass')
            auth = HTTPBasicAuth(username=user_name,
                                 password=password)

            # http_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.sap_hcm_http_proxy')
            # https_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.sap_hcm_https_proxy')
            #
            # proxyDict = {
            #     "http": http_proxy,
            #     "https": https_proxy,
            # }

            post_data = {
                "Header": {
                    "DepartmentID": "",
                    "FromDate": from_date or "19900101",
                    "ToDate": to_date or "99990101",
                }
            }

            department_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.department_sap_url')
            headers = {
                'Content-type': 'application/json',
            }
            # req = requests.post(department_sap_url, auth=auth, data=json.dumps(post_data), headers=headers, proxies=proxyDict)
            req = requests.post(department_sap_url, auth=auth, data=json.dumps(post_data), headers=headers)
            req.raise_for_status()
            sap_data = req.json()
        except Exception as e:
            res.update({
                'state': 'failure',
                'log': odoo.tools.exception_to_unicode(e),
            })
            self.write(res)
            return res

        if not self:
            record = self.create({
                'from_date': from_date or "1990-01-01",
                'to_date': to_date or "9999-01-01",
                'name': 'department',
            })
            record.sync_department_sap(sap_data)
        else:
            self.sync_department_sap(sap_data)
        return res

    def sync_department_sap(self, data):
        if not data:
            self.state = 'succeed'
            return

        sap_data = data.get('Items', list())

        if type(sap_data) == dict:
            sap_data = [sap_data]

        self.result_length = len(sap_data)
        if not self.result_length:
            self.state = 'succeed'
        #order lại dữ liệu đồng bộ về
        sap_data = sorted(sap_data, key=lambda d: (d['DepartmentID'], d['Endda']))

        # chia đồng bộ IMPORT_BATCH_SIZE users 1 lần
        a = len(sap_data) // IMPORT_BATCH_SIZE #phần nguyên
        b = len(sap_data) % IMPORT_BATCH_SIZE #phần dư
        for i in range(1, a + 1):
            line_ids = []
            for x in sap_data[(i-1)*IMPORT_BATCH_SIZE:i*IMPORT_BATCH_SIZE]:
                line_ids.append((0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}))

            queue_vals = {
                'json_sap_value': json.dumps(sap_data[(i-1)*IMPORT_BATCH_SIZE:i*IMPORT_BATCH_SIZE]),
                'log_id': self.id,
                'line_ids': line_ids
            }
            queue_record = self.env['sap.update.queue'].create(queue_vals)
            queue_record.with_delay().action_run()
        if b > 0:
            line_ids = []
            for x in sap_data[a*IMPORT_BATCH_SIZE:]:
                line_ids.append((0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}))

            queue_vals = {
                'json_sap_value': json.dumps(sap_data[a*IMPORT_BATCH_SIZE:]),
                'log_id': self.id,
                'line_ids': line_ids
            }
            queue_record = self.env['sap.update.queue'].create(queue_vals)
            queue_record.with_delay().action_run()

        # for item in sap_data:
        #     queue_vals = {
        #         'json_sap_value': json.dumps([item]),
        #         'log_id': self.id,
        #     }
        #     queue_record = self.env['sap.update.queue'].create(queue_vals)
        #     queue_record.with_delay().action_run()

    def button_test_sync_employee(self):
        sap_data = open('/home/trananhdung/Downloads/data.txt', 'r').read()
        self.sync_employee_sap(json.loads(sap_data))
        return

    def sync_employee_sap(self, data):
        if not data:
            self.state = 'succeed'
            return

        # if type(data) == list:
        #     sap_data = []
        #     for line in data:
        #         date_line = line.get('Items', list())
        #         if date_line:
        #             sap_data.append(date_line)
        sap_data = data
        if type(data) == dict:
            if 'Items' in data:
                sap_data = data.get('Items', list())
            sap_data = [sap_data]

        self.result_length = len(sap_data)
        if not self.result_length:
            self.state = 'succeed'
        # sap_data = sorted(sap_data, key=lambda d: (d['WorkEmail'], d['StartDate']))
        sap_data = sorted(sap_data, key=lambda d: d['Pernr'] if type(d['Pernr']) == 'string' else int(d['Pernr']))
        sap_data = self._group_sap_data_by_employee(sap_data)
        self._create_queues(sap_data)

    def _log_error_date(self, err_info, data_type, sap_data):
        return self.env['sap.error_data.log'].create({
            'name': err_info,
            'data_type': data_type,
            'json_sap_value': json.dumps(sap_data)
        })

    def _group_sap_data_by_employee(self, sap_data):
        """

        @param sap_data:
        @return:
        """
        # Grouping data by WorkEmail
        # We assume each employee have unique work email and it's never change
        grouped_data = {}
        for employee_info in sap_data:
            if 'WorkEmail' not in employee_info or 'Pernr' not in employee_info or ('StartDate' not in employee_info and 'start_date' not in employee_info):
                self._log_error_date('Lack of employee info from SAP api', 'employee', employee_info)
                continue
            if employee_info['WorkEmail'] in grouped_data:
                grouped_data[employee_info['WorkEmail']].append(employee_info)
            else:
                grouped_data[employee_info['WorkEmail']] = [employee_info]

        # Then we need to sort positions by StartDate for each employee
        for key in grouped_data:
            grouped_data[key].sort(key=lambda i: str(i.get('StartDate', i.get('start_date', ''))))
            # if any('StartDate' in info for info in grouped_data[key]):
            #     grouped_data[key].sort(key=lambda i: str(i['StartDate']))
            # else:
            #     grouped_data[key].sort(key=lambda i: str(i['start_date']))


        return grouped_data

    def _create_queues(self, grouped_sap_data, batch_size=None):
        """

        @param grouped_sap_data:
        @param batch_size: int
        @return:
        """
        if batch_size is None:
            batch_size = IMPORT_BATCH_SIZE
        partition = []
        for key in grouped_sap_data:
            if len(partition) < batch_size:
                # Put all employee datas to partition
                partition.extend(grouped_sap_data[key])
            else:
                # Create queue then reset partition for next process
                self._create_single_queue(partition)
                partition.clear()
                partition.extend(grouped_sap_data[key])
        else:
            self._create_single_queue(partition)

    def _create_single_queue(self, sap_data):
        """

        @param sap_data: list of dict - list of employee info by position that get from SAP api
        @return:
        """
        line_ids = [(0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}) for x in sap_data]
        queue_vals = {
            'json_sap_value': json.dumps(sap_data),
            'log_id': self.id,
            'line_ids': line_ids
        }
        queue_record = self.env['sap.update.queue'].create(queue_vals)
        queue_record.with_delay().action_run()

    # def _create_queue(self, sap_data, index=0):
    #     line_ids = []
    #     if index+IMPORT_BATCH_SIZE <= len(sap_data):
    #         for x in sap_data[index:index+IMPORT_BATCH_SIZE]:
    #             line_ids.append((0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}))
    #         k = 0
    #         for i in range(1, 10):
    #             if sap_data[index+IMPORT_BATCH_SIZE]['WorkEmail'] == sap_data[index+IMPORT_BATCH_SIZE+i]['WorkEmail']:
    #                 line_ids.append((0, False, {'json_sap_value': json.dumps([sap_data[index+IMPORT_BATCH_SIZE+i]]), 'state': 'draft'}))
    #                 k += 1
    #             else:
    #                 break
    # 
    #         queue_vals = {
    #             'json_sap_value': json.dumps(sap_data[index:index+IMPORT_BATCH_SIZE+k]),
    #             'log_id': self.id,
    #             'line_ids': line_ids
    #         }
    #         queue_record = self.env['sap.update.queue'].create(queue_vals)
    #         queue_record.with_delay().action_run()
    #         self._create_queue(sap_data, index+IMPORT_BATCH_SIZE+k)
    #     else:
    #         for x in sap_data[index:len(sap_data)]:
    #             line_ids.append((0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}))
    #         queue_vals = {
    #             'json_sap_value': json.dumps(sap_data[index:len(sap_data)]),
    #             'log_id': self.id,
    #             'line_ids': line_ids
    #         }
    #         queue_record = self.env['sap.update.queue'].create(queue_vals)
    #         queue_record.with_delay().action_run()

    def get_sap_all_position(self, from_date=False, to_date=False):
        res = {
            'name': 'position',
            'state': 'succeed',
            'log': '',
        }

        try:
            user_name = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_user')
            password = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_pass')
            auth = HTTPBasicAuth(username=user_name,
                                 password=password)

            # http_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.sap_hcm_http_proxy')
            # https_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.sap_hcm_https_proxy')
            #
            # proxyDict = {
            #     "http": http_proxy,
            #     "https": https_proxy,
            # }

            post_data = {
                "Header": {
                    "PositionCode": "",
                    "FromDate": from_date or "19900101",
                    "ToDate": to_date or "99990101",
                }
            }

            department_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.position_sap_url')
            headers = {
                'Content-type': 'application/json',
            }
            # req = requests.post(department_sap_url, auth=auth, data=json.dumps(post_data), headers=headers, proxies=proxyDict)
            req = requests.post(department_sap_url, auth=auth, data=json.dumps(post_data), headers=headers)

            result = req.raise_for_status()

            sap_data = req.json()
        except Exception as e:
            res.update({
                'state': 'failure',
                'log': odoo.tools.exception_to_unicode(e),
            })
            self.write(res)
            return res

        if not self:
            record = self.create({
                'from_date': from_date or "1990-01-01",
                'to_date': to_date or "9999-01-01",
                'name': 'position',
            })
            record.sync_position_sap(sap_data)
        else:
            self.sync_position_sap(sap_data)
        return res

    def sync_position_sap(self, data):
        if not data:
            self.state = 'succeed'
            return

        sap_data = data.get('Items', list())
        if type(sap_data) == dict:
            sap_data = [sap_data]

        sap_data = sorted(sap_data, key=lambda d: (str(d['PositionCode']), str(d['ValidTo'])))
        self.result_length = len(sap_data)
        if not self.result_length:
            self.state = 'succeed'
        # chia đồng bộ IMPORT_BATCH_SIZE users 1 lần
        a = len(sap_data) // IMPORT_BATCH_SIZE #phần nguyên
        b = len(sap_data) % IMPORT_BATCH_SIZE #phần dư
        for i in range(1, a + 1):
            line_ids = []
            for x in sap_data[(i-1)*IMPORT_BATCH_SIZE:i*IMPORT_BATCH_SIZE]:
                line_ids.append((0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}))

            queue_vals = {
                'json_sap_value': json.dumps(sap_data[(i-1)*IMPORT_BATCH_SIZE:i*IMPORT_BATCH_SIZE]),
                'log_id': self.id,
                'line_ids': line_ids
            }
            queue_record = self.env['sap.update.queue'].create(queue_vals)
            queue_record.with_delay().action_run()
        if b > 0:
            line_ids = []
            for x in sap_data[a*IMPORT_BATCH_SIZE:]:
                line_ids.append((0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}))

            queue_vals = {
                'json_sap_value': json.dumps(sap_data[a*IMPORT_BATCH_SIZE:]),
                'log_id': self.id,
                'line_ids': line_ids
            }
            queue_record = self.env['sap.update.queue'].create(queue_vals)
            queue_record.with_delay().action_run()

    def get_sap_all_job(self, from_date=False, to_date=False):
        res = {
            'name': 'job',
            'state': 'succeed',
            'log': '',
        }

        try:
            user_name = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_user')
            password = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_pass')
            auth = HTTPBasicAuth(username=user_name, password=password)

            post_data = {
                "Header": {
                    "JobCode": "",
                    "FromDate": from_date or "19900101",
                    "ToDate": to_date or "99990101",
                }
            }

            job_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.job_sap_url')
            headers = {
                'Content-type': 'application/json',
            }
            req = requests.post(job_sap_url, auth=auth, data=json.dumps(post_data), headers=headers)
            result = req.raise_for_status()
            sap_data = req.json()
        except Exception as e:
            res.update({
                'state': 'failure',
                'log': odoo.tools.exception_to_unicode(e),
            })
            self.write(res)
            return res

        if not self:
            record = self.create({
                'from_date': from_date or "1990-01-01",
                'to_date': to_date or "9999-01-01",
                'name': 'job',
            })
            record.sync_job_sap(sap_data)
        else:
            self.sync_job_sap(sap_data)
        return res

    def sync_job_sap(self, data):
        if not data:
            self.state = 'succeed'
            return

        sap_data = data.get('Items', list())
        if type(sap_data) == dict:
            sap_data = [sap_data]

        sap_data = sorted(sap_data, key=lambda d: (str(d['JobCode']), str(d['ValidTo'])))
        self.result_length = len(sap_data)
        if not self.result_length:
            self.state = 'succeed'
        # chia đồng bộ IMPORT_BATCH_SIZE users 1 lần
        a = len(sap_data) // IMPORT_BATCH_SIZE #phần nguyên
        b = len(sap_data) % IMPORT_BATCH_SIZE #phần dư
        for i in range(1, a + 1):
            line_ids = []
            for x in sap_data[(i-1)*IMPORT_BATCH_SIZE:i*IMPORT_BATCH_SIZE]:
                line_ids.append((0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}))

            queue_vals = {
                'json_sap_value': json.dumps(sap_data[(i-1)*IMPORT_BATCH_SIZE:i*IMPORT_BATCH_SIZE]),
                'log_id': self.id,
                'line_ids': line_ids
            }
            queue_record = self.env['sap.update.queue'].create(queue_vals)
            queue_record.with_delay().action_run()
        if b > 0:
            line_ids = []
            for x in sap_data[a*IMPORT_BATCH_SIZE:]:
                line_ids.append((0, False, {'json_sap_value': json.dumps([x]), 'state': 'draft'}))

            queue_vals = {
                'json_sap_value': json.dumps(sap_data[a*IMPORT_BATCH_SIZE:]),
                'log_id': self.id,
                'line_ids': line_ids
            }
            queue_record = self.env['sap.update.queue'].create(queue_vals)
            queue_record.with_delay().action_run()


class SAPUpdateQueue(models.Model):
    _name = 'sap.update.queue'
    _description = 'Sap Update Queue'

    json_sap_value = fields.Char(required=True)
    log_id = fields.Many2one('daily.sap.sync.log', 'Log', required=True)
    log = fields.Text(string='Log', copy=False)
    state = fields.Selection(
        [('draft', 'Draft'), ('succeed', 'Successfully'), ('failure', 'Failure'), ('cancel', 'Cancel')],
        string='State', readonly=True, default='draft', required=True)
    line_ids = fields.One2many('sap.update.queue.line', 'parent_id', string='Line')

    def action_run(self):
        fail = False
        for line in self.line_ids.filtered(lambda r: r.state == 'draft'):
            try:
                with self.env.cr.savepoint():
                    sap_value = json.loads(line.json_sap_value)
                    for item in sap_value:
                        if self.log_id.name == 'employee':
                            self.env['hr.employee'].action_update_from_sap(item)
                        elif self.log_id.name == 'department':
                            self.env['hr.department'].action_update_from_sap(item)
                        elif self.log_id.name == 'position':
                            self.env['hr.job'].action_update_from_sap(item)
                        elif self.log_id.name == 'job':
                            self.env['hr.position'].action_update_from_sap(item)
                    line.state = 'succeed'
            except Exception as e:
                fail = True
                line.write({
                    'log': str(e),
                    'state': 'failure'
                })

        self.state = 'failure' if fail else 'succeed'
        if self.log_id:
            self.log_id.try_done()

        return


class SAPUpdateQueueLine(models.Model):
    _name = 'sap.update.queue.line'
    _description = 'Sap Update Queue Line'

    json_sap_value = fields.Char(required=True)
    log = fields.Text(string='Log', copy=False)
    state = fields.Selection(
        [('draft', 'Draft'), ('succeed', 'Successfully'), ('failure', 'Failure'), ('cancel', 'Cancel')],
        string='State', readonly=True, default='draft', required=True)
    parent_id = fields.Many2one('sap.update.queue', string='Parent')


class SAPErrorData(models.Model):
    _name = 'sap.error_data.log'
    _description = 'Sap Error Data Log'

    name = fields.Char(string='Error')
    data_type = fields.Selection([('employee', _('Employee')),
                                  ('department', _('Department')),
                                  ('job', _('Job')),
                                  ('position', _('Position'))])
    json_sap_value = fields.Text(required=True, string='SAP Data')
