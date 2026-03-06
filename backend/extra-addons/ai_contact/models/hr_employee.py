from odoo import models, fields, api, _
import redis
import logging
import time
from odoo.exceptions import ValidationError
from datetime import datetime

_logger = logging.getLogger(__name__)
r_connection = None


def redis_connection(func):
    """

    :param func:
    :return:
    """

    def wrapper(self, *args, **kwargs):
        global r_connection
        retry = 0

        # Get redis config host, port, password from ir.config_parameter
        try:
            if r_connection is None:
                retry = kwargs.get('retry', 0)
                ICPSudo = self.env['ir.config_parameter'].sudo()
                host = ICPSudo.get_param('redit_host')
                port = ICPSudo.get_param('redit_port')
                password = ICPSudo.get_param('redit_password')
                r_connection = redis.Redis(host=host, port=port, password=password)
            if r_connection.ping():
                kwargs.update(redis_conn=r_connection)
                if 'retry' in kwargs:
                    kwargs.pop('retry')
                return func(self, *args, **kwargs)
            else:
                raise redis.exceptions.ConnectionError('Kết nối Redis Fail')
        except redis.exceptions.ConnectionError as e:
            # Catch connection error to retry 5 times every 5s
            r_connection = None  # set r_connection to None to refresh the redis connection
            if retry >= 5:
                raise e
            kwargs.update(retry=retry + 1)
            _logger.warning(f'[REDIS] {e.__repr__()}. System will try to connect after 5s')
            time.sleep(5)  # thread sleep 5s after retry
            _logger.info(f'[REDIS] Retry to {retry}/5 connect redis server!')
            return wrapper(self, *args, **kwargs)
        except redis.exceptions.ResponseError as e:
            raise e
    return wrapper


class HrJob(models.Model):
    _inherit = "hr.job"

    _response_fields = ['id', 'name', 'code']

    def _get_published_model_action(self):
        published_model_action = super(HrJob, self)._get_published_model_action()
        published_model_action.extend([
            'get_contact_job_list',
        ])
        return published_model_action

    def get_contact_job_list(self, keyword=None, department_ids=None, limit=20, page=1, sort='name ASC', count=False):
        offset = limit * (page - 1)
        domain = [('active', '=', True)]
        if department_ids is not None:
            domain.append(('department_id', 'in', department_ids))
        if keyword is not None:
            domain.append(('name', 'ilike', keyword))
        jobs = self.env['hr.job'].search(domain, limit=limit, offset=offset, order=sort)
        result = []
        for job in jobs:
            result.append({
                'id': job.id,
                'name': job.name,
                'code': job.code,
            })
        if count:
            jobs_count = self.env['hr.job'].search_count(domain)
            return {
                'records': result,
                'total_records': jobs_count,
            }
        else:
            return result


class HrEmployee(models.Model):
    _inherit = "hr.employee"

    date_join_company = fields.Date(string='Date join company', tracking=True)
    count_view = fields.Integer(string='Count view')
    rank_id = fields.Many2one('hr.employee.rank', string="Cấp bậc")
    rank_group_id = fields.Many2one('hr.employee.rank.group', string="Cấp nhân sự")
    department_code = fields.Char(compute='_compute_department_code', store=True)
    date_birthday = fields.Char(compute='_compute_birthday', store=True)
    month_birthday = fields.Integer(compute='_compute_birthday', store=True)

    def _get_published_model_action(self):
        published_model_action = super(HrEmployee, self)._get_published_model_action()
        published_model_action.extend([
            'get_organizational_chart',
            'get_organizational_chart_v2',
            'get_contact_info',
            'get_contact_list',
            'get_contact_list_by_birthday',
            'get_list',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(HrEmployee, self)._get_model_action_permissions()
        published_action_permissions.update({
            # 'get_organizational_chart': ['sz_user_roles.res_permissions_general_general','sz_user_roles.res_permissions_contact_get_organization_chart'],
            # 'get_contact_info': ['sz_user_roles.res_permissions_general_general','sz_user_roles.res_permissions_contact_get_info'],
            # 'get_contact_list': ['sz_user_roles.res_permissions_general_general','sz_user_roles.res_permissions_contact_get_list'],
            # 'get_list': ['sz_user_roles.res_permissions_general_general','sz_user_roles.res_permissions_contact_get_list'],
            'get_organizational_chart': ['sz2_servicedesk_customize.res_permissions_contact_get_organization_chart'],
            'get_organizational_chart_v2': ['sz2_servicedesk_customize.res_permissions_contact_get_organization_chart'],
            'get_contact_info': ['sz2_servicedesk_customize.res_permissions_contact_get_info'],
            'get_contact_list': ['sz2_servicedesk_customize.res_permissions_contact_get_list'],
            'get_contact_list_by_birthday': ['sz2_servicedesk_customize.res_permissions_contact_get_list'],
            'get_list': ['sz2_servicedesk_customize.res_permissions_contact_get_list'],
        })
        return published_action_permissions

    @api.depends('department_id')
    def _compute_department_code(self):
        for rec in self:
            if not rec.department_id:
                rec.department_code = False
                continue

            rec.department_code = rec.department_id.code

    @api.depends('birthday')
    def _compute_birthday(self):
        for rec in self:
            if not rec.birthday:
                rec.date_birthday = ''
                rec.month_birthday = False
                continue
            rec.date_birthday = datetime.strftime(rec.birthday, '%m-%d')
            rec.month_birthday = rec.birthday.month

    @api.onchange('rank_group_id')
    def _onchange_rank_group_id(self):
        domain = [('rank_group_id', '=', self.rank_group_id.id)] if self.rank_group_id else []
        return {"domain": {"rank_id": domain}}

    # đếm số lượt tính cả lượt xem hiện tại
    def get_count_view_employee(self, increase=True):
        redis_connector = self.env['redis.connector']
        count_view_cache_key = self.get_count_view_employee_cache_key()
        count_view = redis_connector.get(count_view_cache_key)

        if not increase:
            return count_view if count_view else self.count_view

        if count_view:
            new_count_view = int(count_view)
            if increase:
                new_count_view += 1
                redis_connector.set(count_view_cache_key, new_count_view)
        else:
            new_count_view = self.count_view + 1 if self.count_view else 1
            redis_connector.set(count_view_cache_key, new_count_view)

        #   Search Job in Queue Save count view from cache to db
        #   If having record then return view to improve performance else create job save view
        des_search = f'hr.employee({self.id},)'
        search_save_view_news = self.env['queue.job'].search(
            [('channel', '=', 'root.hr_employee_view_count'), ('func_string', 'ilike', des_search),
             ('state', 'in', ['pending', 'enqueued'])])
        if search_save_view_news:
            return new_count_view

        # Save count view from cache to db and remove it from cache
        time_save_count_view_in_second = self.env['ir.config_parameter'].sudo().get_param(
            'sz_news_management.time_save_count_view_in_second', 60 * 60)
        if not time_save_count_view_in_second.isnumeric():
            raise ValueError(_('Param Time Save Count View Employee is not set or wrong format!'))
        self.with_delay(channel='root.hr_employee_view_count', priority=1,
                        eta=int(time_save_count_view_in_second))._save_count_view_employee_from_cache()

        return new_count_view

    def get_count_view_employee_cache_key(self):
        return 'systemz_view_count.hr_employee_%s' % str(self.id)

    # Save count view from cache to db and remove it from cache
    def _save_count_view_employee_from_cache(self):
        redis_connector = self.env['redis.connector']
        key_in_cache = self.get_count_view_employee_cache_key()
        count_view = redis_connector.get(key_in_cache)
        if count_view is not None:
            self.count_view = count_view
        self.env.cr.commit()
        redis_connector.remove(key_in_cache)

    def get_detail_data(self, employee_id, param_count_view=True, search_department_ids=[], search_job_ids=[]):
        record = self.env['hr.employee'].search([('id', '=', employee_id)])
        # count_view = record.get_count_view_employee(increase=param_count_view)
        count_view = 1 # default = 1 do không dùng tham số này, tránh gọi func get count view để sinh ra job queue
        list_department_id = record.get_parent_department(record.department_id)
        if list_department_id == '':
            list_parent_department_dict = []
        else:
            list_parent_department_dict = record.get_parent_department_ids(list_department_id.split(","))

        if len(list_parent_department_dict) >= 3:
            list_parent_department_dict = list_parent_department_dict[len(list_parent_department_dict) - 3:]

        employee_department = record.department_id
        employee_job = record.job_id

        rank = {
            'id': record.rank_id.id or 0,
            'code': record.rank_id.code or '',
            'name': record.rank_id.name or '',
        }
        rank_group = {
            'id': record.rank_group_id.id or 0,
            'code': record.rank_group_id.code or '',
            'name': record.rank_group_id.name or '',
        }
        positions = []
        for position in record.employee_position_ids:
            if len(search_department_ids) > 0 and employee_department.id not in search_department_ids:
                if position.department_id.id in search_department_ids:
                    employee_department = position.department_id
                    employee_job = position.job_id
            if len(search_department_ids) == 0 and len(search_job_ids) > 0 and employee_job.id not in search_job_ids:
                if position.job_id.id in search_job_ids:
                    employee_department = position.department_id
                    employee_job = position.job_id
            is_main = False
            if position.job_id == record.job_id and position.department_id == record.department_id:
                is_main = True
            positions.append({
                'id': position.id,
                'job_id': position.job_id.id or 0,
                'job_name': position.job_id.name or '',
                'job_code': position.job_id.code or '',
                'department_id': position.department_id.id or 0,
                'department_name': position.department_id.name or '',
                'department_code': position.department_id.code or '',
                'manager_id': position.manager_id.id or 0,
                'manager_name': position.manager_id.name or '',
                'contract_type': position.contract_type or '',
                'date_join_company': record.date_join_company or '',
                'address_office': record.address_office or '',
                'is_main': is_main,
            })

        department = {
            'id': employee_department.id or 0,
            'name': employee_department.name or '',
            'code': employee_department.code or ''
        }
        job = {
            'id': employee_job.id or 0,
            'name': employee_job.name or '',
            'code': employee_job.code or ''
        }

        data = {
            "job": job,
            "department": department,
            'name': record.name or '',
            'code': record.barcode or '',
            'birthday': record.birthday or '',
            'date_join_company': record.date_join_company or '',
            'gender': record.gender,
            'work_email': record.work_email or '',
            'private_email': record.private_email or '',
            'mobile_phone': record.mobile_phone or '',
            'work_phone': record.work_phone or '',
            'id': record.id,
            'address_office': record.address_office or '',
            'personal_address': record.personal_address or '',
            'marital_status': record.marital_status or '',
            'contract_type': record.contract_type or '',
            'rank': rank,
            'rankgroup': rank_group,
            'list_parent_department_dict': list_parent_department_dict,
            'positions': positions,
            'avatar': record.user_id.get_avatar_url() if record.user_id else ''
        }
        if param_count_view:
            data['count_view'] = count_view

        return data

    def _get_general_info(self):
        self.ensure_one()
        return {
            'id': self.id,
            'user_id': {
                'id': self.user_id.id,
                'name': self.user_id.name,
                'login': self.user_id.login,
                'avatar': self.user_id.get_avatar_url()
            },
            'department_id': {
              'id': self.department_id.id or 0,
              'name': self.department_id.name or '',
              'code': self.department_id.code or '',
            },
            'name': self.name,
            'email': self.work_email
        }

    def _prepare_domain_for_list(self, filter_conditions=None):
        """
        @param filter_conditions:
        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}
        domain = []
        keyword = filter_conditions.get('keyword')
        user_id = filter_conditions.get('user_id', False)
        from_kpi_report = filter_conditions.get('from_kpi_report', False)
        exclude_managers = filter_conditions.get('exclude_managers', False)

        if keyword is not None:
            domain.extend(['|', ('name', 'ilike', keyword), ('work_email', 'ilike', keyword)])

        if user_id:
            user = self.env['res.users'].browse(user_id)
            # Nếu là lọc cho droplist cá nhân ở báo cáo cá nhân thì:
            # - Nếu là trưởng đơn vị thì ẩn employee hiện tại
            if from_kpi_report and user.current_department_id.manager_id == user.employee_id:
                domain.extend([('parent_id.user_id', '=', user_id)])
            else:
                domain.extend(['|', ('user_id', '=', user_id), ('parent_id.user_id', '=', user_id)])

        if exclude_managers:
            # Lấy danh sách ID của những người đang làm manager_id của một department nào đó
            manager_ids = self.env['hr.department'].search([('manager_id', '!=', False)]).mapped('manager_id.id')
            if manager_ids:
                domain.extend([('id', 'not in', manager_ids)])

        return domain

    def get_list(self, filter_conditions=None, limit=20, page=1, sort='name asc'):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """
        domain = self._prepare_domain_for_list(filter_conditions)
        employees = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.search_count(domain)
        return {
            'records': [emp._get_general_info() for emp in employees],
            'total_records': count
        }

    def get_contact_info(self, id, search_department_ids=[], search_job_ids=[]):
        data = self.get_detail_data(employee_id=id, search_department_ids=search_department_ids, search_job_ids=search_job_ids)
        return {
            'DATA': data
        }

    def get_parent_department(self, department):
        department_list_id = ''
        parent_department = department.parent_id
        if parent_department:
            list_id = self.get_parent_department(parent_department)
            department_list_id += list_id + ','

        if department:
            department_list_id += str(department.id)

        return department_list_id

    def get_parent_department_ids(self, department_ids):
        domain = [('id', 'in', department_ids)]
        departments = self.env['hr.department'].search(domain, order='org_level asc')

        data = []
        for department in departments:
            rec = {
                'id': department.id,
                'name': department.name,
                'code': department.code
            }
            data.append(rec)

        return data

    def get_domain_from_filter_condition(self, filter_conditions):
        domain = [('employee_status', '=', 3)]

        # Only show active employee in the list
        department_id = filter_conditions.get('department_id', False)
        department_ids = filter_conditions.get('department_ids', False)
        job_id = filter_conditions.get('job_id', False)
        job_ids = filter_conditions.get('job_ids', False)
        keyword = filter_conditions.get('keyword', False)
        phone = filter_conditions.get('phone', False)
        email = filter_conditions.get('email', False)
        birthday = filter_conditions.get('birthday', False)
        month_birthday = filter_conditions.get('month_birthday', False)

        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()), ('work_email', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend(['|', ('department_id', 'child_of', department_ids), ('employee_position_ids.department_id', 'child_of', department_ids)])
        if department_id:
            domain.extend(['|', ('department_id', 'child_of', department_id), ('employee_position_ids.department_id', 'child_of', department_id)])
        if job_id:
            domain.extend(['|', ('job_id', '=', job_id), ('employee_position_ids.job_id', '=', job_id)])
        if job_ids:
            domain.extend(['|', ('job_id', 'in', job_ids), ('employee_position_ids.job_id', 'in', job_ids)])
        if birthday:
            domain.extend([('date_birthday', '=', str(birthday.strip()[5:]))])
        if month_birthday and 1 <= month_birthday <= 12 and isinstance(month_birthday, int):
            domain.extend([('month_birthday', '=', month_birthday)])
        if phone:
            domain.extend(['|', ('work_phone', 'ilike', phone.strip()), ('mobile_phone', 'ilike', phone.strip())])
        if email:
            domain.extend(['|', ('work_email', 'ilike', email.strip()), ('private_email', 'ilike', email.strip())])
        query = self.env['hr.employee']._where_calc(domain)
        tables, where_clause, where_params = query.get_sql()
        return where_clause, where_params

    @api.model
    def get_contact_list(self, filter_conditions, limit=20, page=1):
        where_clause, where_params = self.get_domain_from_filter_condition(filter_conditions)
        offset = limit * (page - 1)

        #dùng query để order dữ liệu
        sort_by = '"hr_employee"."name", CAST (hr_employee.pin AS Decimal),"d"."name", "hr_employee"."date_join_company", "b"."code", "hr_employee"."barcode"'

        query = f'''
        select hr_employee.id from hr_employee hr_employee
            left join hr_department b on hr_employee.department_id = b.id
            left join hr_employee_rank_group c on hr_employee.rank_group_id = c.id
            left join hr_employee_rank d on hr_employee.rank_id = d.id
            where {where_clause}
            ORDER BY {sort_by}

            limit %s 
            offset %s
        '''
        params = where_params + [limit, offset]
        self._cr.execute(query, params)
        employee_list = self._cr.dictfetchall()

        #đếm số bản ghi
        query_count = f'''
        select hr_employee.id from hr_employee hr_employee
            left join hr_department b on hr_employee.department_id = b.id
            left join hr_employee_rank_group c on hr_employee.rank_group_id = c.id
            left join hr_employee_rank d on hr_employee.rank_id = d.id
            where {where_clause}
        '''
        self._cr.execute(query_count, where_params)
        count_employee_list = self._cr.dictfetchall()
        total_record = len(count_employee_list)

        data = []
        # xử lý case đang lọc theo phòng ban nào cần hiển thị phòng ban/chức vụ
        # của nhân viên tương ứng vơ phòng ban đó do có trường hợp kiêm nhiệm
        if filter_conditions.get('department_id', False):
            search_department_ids = [filter_conditions.get('department_id', 0)]
        elif filter_conditions.get('department_ids', False):
            search_department_ids = filter_conditions.get('department_ids', [])
        else:
            search_department_ids = []

        if filter_conditions.get('job_ids', False):
            search_job_ids = filter_conditions.get('job_ids', [])
        else:
            search_job_ids = []
        for rec in employee_list:
            employee = self.env['hr.employee'].sudo().search([('id', '=', rec['id'])])
            result = employee.get_detail_data(employee_id=employee.id, param_count_view=False, search_department_ids=search_department_ids, search_job_ids=search_job_ids)
            data.append(result)

        last_page = total_record <= offset + limit

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page,
        }

    # API lấy danh sách sinh nhật theo tháng, order nhân viên có sinh nhật hôm nay lên đầu, tiếp theo là các nhân viên có
    # sinh nhật gần nhất, không hiển thị danh sách nhân viên có sinh nhật đã qua
    def get_contact_list_by_birthday(self, month, limit=20, page=1):
        #validate month
        if month not in [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]:
            raise ValidationError('Dữ liệu tháng không hợp lệ!')
        offset = limit * (page - 1)

        #dùng query để order dữ liệu
        sort_by = f"""
            CASE
                WHEN EXTRACT(DAY FROM birthday) = EXTRACT(DAY FROM CURRENT_DATE) THEN 0
                ELSE 1
            END,
            EXTRACT(DAY FROM birthday),
            name ASC
        """

        #đếm số bản ghi
        query_count = f"""
            SELECT COUNT(id)
            FROM hr_employee
            WHERE birthday IS NOT NULL
                AND month_birthday = {month}
                AND employee_status = '3'
                AND EXTRACT(DAY FROM birthday) >= EXTRACT(DAY FROM CURRENT_DATE)
        """
        self._cr.execute(query_count)
        count_employee_result = self._cr.fetchone()
        total_record = count_employee_result[0]

        query = f"""
            SELECT id
            FROM hr_employee
            WHERE birthday IS NOT NULL
                AND month_birthday = {month}
                AND employee_status = '3'
                AND EXTRACT(DAY FROM birthday) >= EXTRACT(DAY FROM CURRENT_DATE)
            ORDER BY {sort_by}
            LIMIT {limit} OFFSET {offset};
        """
        self._cr.execute(query)
        employee_id_list = self._cr.fetchall()
        employee_ids = [data[0] for data in employee_id_list]
        employees = self.env['hr.employee'].sudo().browse(employee_ids)

        data = []
        for record in employees:
            result = {
                'id': record.id,
                'name': record.name or '',
                'code': record.barcode or '',
                'birthday': record.birthday or '',
                "job": {
                    'id': record.job_id.id or 0,
                    'name': record.job_id.name or '',
                    'code': record.job_id.code or ''
                },
                "department": {
                    'id': record.department_id.id or 0,
                    'name': record.department_id.name or '',
                    'code': record.department_id.code or ''
                },
                'gender': record.gender,
                'avatar': record.user_id.get_avatar_url() if record.user_id else ''
            }
            data.append(result)

        last_page = total_record <= offset + limit
        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page,
        }

    # api lấy sơ đồ tổ chức của nhân viên (V2)
    # lấy con dưới 1 cấp và cấp trên trực tiếp
    # trường hợp kiêm nhiệm thì cấp trên trực tiếp lấy từ cấu hình kiêm nhiệm
    # hiển thị:
    #   1. cấp trên trực tiếp: tên + chức vụ (của phòng ban tương ứng với phòng ban đang hiển thị cho nhân viên hiện tại) + SL cấp dưới trực tiếp tương ứng theo phòng ban
    #   2. cấp hiện tại: tên + chức vụ hiện tại (khi chọn chức vụ kiêm nhiệm thì hiển thị theo chức vụ kiêm nhiệm) + SL cấp dưới trực tiếp tương ứng theo phòng ban
    #   3. cấp dưới trực tiếp: tên + chức vụ (của phòng ban tương ứng với phòng ban đang hiển thị cho nhân viên hiện tại) + SL cấp dưới trực tiếp tương ứng theo phòng ban
    def get_organizational_chart_v2(self, position_id=None, employee_id=None):
        if position_id is not None:
            position = self.env['hr.employee.position'].search([('id', '=', position_id)])
            if not position:
                return {
                    'data': {'self': {}, 'manager': {}, 'children': []}
                }
            employee = position.employee_id
            job = position.job_id
            department_id = position.department_id.id
            manager = position.manager_id
            manager_job = position.manager_job_id
            manager_department_id = position.manager_department_id.id
        else:
            employee = self.env['hr.employee.public'].search([('id', '=', employee_id)])
            if not employee:
                return {
                    'data': {'self': {}, 'manager': {}, 'children': []}
                }
            job = employee.job_id
            department_id = employee.department_id.id
            manager = employee.parent_id
            manager_job = manager.job_id
            manager_department_id = manager.department_id.id
        emp_child_count, children_data = self._get_direct_child_ids(employee, department_id)
        mng_child_count = self._get_direct_employee_child_count(manager, manager_department_id)
        data = {
            "self": self._prepare_employee_data_v2(employee, job, emp_child_count),
            "manager" : self._prepare_employee_data_v2(manager, manager_job, mng_child_count),
            "children": children_data,
        }
        return {
            'data': data
        }

    def _prepare_employee_data_v2(self, employee, job=None, sub_count=0):
        if job is None or not job:
            job = employee.sudo().job_id
        return {
            'id': employee.id or 0,
            'name': employee.name or '',
            'avatar': employee.user_id.get_avatar_url() if employee.user_id else '',
            'job': {
                'id': job.id or 0,
                'name': job.name or '',
                'code': job.code or ''
            },
            'sub_count': sub_count,
        }

    def _get_direct_child_ids(self, employee, department_id=None):
        # Trả về dữ liệu cấp dưới trực tiếp
        employee_child_domain, employee_child_position_domain = self._get_domain_direct_child_ids(employee, department_id)
        employees_child = self.env['hr.employee'].search(employee_child_domain)
        employees_position_child = self.env['hr.employee.position'].search(employee_child_position_domain)
        children = []
        for ec in employees_child:
            ec_sub_count = self._get_direct_employee_child_count(ec, ec.department_id.id)
            children.append(self._prepare_employee_data_v2(ec, ec.job_id, ec_sub_count))
        for epc in employees_position_child:
            epc_sub_count = self._get_direct_employee_child_count(epc, epc.department_id.id)
            children.append(self._prepare_employee_data_v2(epc.employee_id, epc.job_id, epc_sub_count))
        return len(employees_child) + len(employees_position_child), children

    def _get_direct_employee_child_count(self, employee, department_id=None):
        # Trả về số lượng nhân viên cấp dưới trực tiếp
        employee_child_domain, employee_child_position_domain = self._get_domain_direct_child_ids(employee, department_id)
        employee_child_count = self.env['hr.employee'].search_count(employee_child_domain)
        employee_position_child_count = self.env['hr.employee.position'].search_count(employee_child_position_domain)
        return employee_child_count + employee_position_child_count

    def _get_domain_direct_child_ids(self, employee, department_id=None):
        # Trả về domain lấy dữ liệu cấp dưới trực tiếp dựa theo trường parent_id & department_id ở hr.employee
        # và manager_id & manager_department_id ở bảng hr.employee.position (bảng chức vụ kiêm nhiệm)
        employee_child_domain = [('parent_id', '=', employee.id)]
        employee_position_child_count = [('manager_id', '=', employee.id)]
        if department_id is not None:
            employee_child_domain.append(('department_id.parent_id', '=', department_id))
            employee_position_child_count.append(('manager_department_id', '=', department_id))
        return employee_child_domain, employee_position_child_count

# api lấy sơ đồ tổ chức của nhân viên
# lấy con dưới 1 cấp và tất cả những người to hơn
    def get_organizational_chart(self, id):
        employee = self.env['hr.employee.public'].search([('id', '=', id)])
        if not employee:  # to check
            return {
                'managers': [],
                'children': [],
            }

        # compute employee data for org chart
        ancestors, current = self.env['hr.employee.public'].sudo(), employee.sudo()
        while current.parent_id and len(ancestors) < self._managers_level+1:
            ancestors += current.parent_id
            current = current.parent_id
        # Get the employee's child number
        self.env.cr.execute("""
            WITH RECURSIVE ct_request(id, parent_id, root_id) AS (
                SELECT t.id, t.parent_id, t.parent_id root_id, 1 as ccount
                FROM hr_employee t
                 WHERE t.active=TRUE AND t.parent_id in %s
              UNION ALL
                SELECT t.id, t.parent_id, st.root_id, st.ccount + 1
                FROM hr_employee t, ct_request st
                WHERE t.active=TRUE AND t.parent_id = st.id
            )
            SELECT list_emp.root_id, count(*)
            from (SELECT * FROM ct_request) list_emp
            GROUP BY list_emp.root_id;
         """, (tuple(ancestors.ids + [employee.id] + employee.child_ids.ids), ))
        dict_count_employees = {}
        for d in self.env.cr.fetchall():
            dict_count_employees[d[0]] = d[1]
        # Build return data
        values = dict(
            self=self._prepare_employee_data(employee, dict_count_employees),
            managers=[
                self._prepare_employee_data(ancestor, dict_count_employees)
                for idx, ancestor in enumerate(ancestors)
                if idx < self._managers_level and ancestor.employee_status == '3'
            ],
            managers_more=len(ancestors) > self._managers_level,
            children=[self._prepare_employee_data(child, dict_count_employees) for child in employee.child_ids if child.employee_status == '3'],
        )
        values['managers'].reverse()
        return {
            'data': values
        }

    _managers_level = 5

    def _prepare_employee_data(self, employee, dict_count_employees={}):
        job = employee.sudo().job_id
        indirect_sub_count = (dict_count_employees[employee.id] if employee.id in dict_count_employees else employee.child_all_count)
        return {
            'id': employee.id,
            'name': employee.name,
            'avatar': employee.user_id.get_avatar_url() if employee.user_id else '',
            'job': {
                'id': job.id,
                'name': job.name or '',
                'code': job.code or ''
            },
            'direct_sub_count': len(employee.child_ids),
            'indirect_sub_count': indirect_sub_count - len(employee.child_ids)
        }


class HrEmployeeBase(models.AbstractModel):
    _inherit = "hr.employee.base"

    date_join_company = fields.Date(string='Date join company', tracking=True)
    count_view = fields.Integer(string='Count view')
    rank_id = fields.Many2one('hr.employee.rank', string="Cấp bậc")
    rank_group_id = fields.Many2one('hr.employee.rank.group', string="Cấp nhân sự")
    department_code = fields.Char(compute='_compute_department_code', store=True)