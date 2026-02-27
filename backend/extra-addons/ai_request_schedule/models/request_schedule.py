from odoo import models, fields, api, _
from datetime import datetime, timedelta, date
from odoo.tools import DEFAULT_SERVER_DATETIME_FORMAT, DEFAULT_SERVER_DATE_FORMAT
from odoo.exceptions import ValidationError, UserError
from odoo.addons.generic_request.models.request_request import (AVAILABLE_IMPACTS, AVAILABLE_URGENCIES)
from odoo.osv import expression
import base64


class RequestSchedule(models.Model):
    _name = 'request.schedule'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    _description = 'Request Schedule'
    _rec_name = 'code'

    code = fields.Char(required=True, index=True, default="New", copy=False)
    name = fields.Char(string='Request Name')
    type = fields.Selection(string='Type', selection=[('week', 'Week'), ('month', 'Month')])
    start_date = fields.Date(string='Start Date')
    end_date = fields.Date(string='End Date')
    selected_week_day = fields.Many2many('schedule.week.day', 'request_schedule_schedule_week_day_rel')
    selected_month = fields.Many2many('schedule.month', 'request_schedule_schedule_month_rel')
    selected_day_in_month = fields.Many2many('schedule.month.day', 'request_schedule_schedule_month_day_rel')
    last_month_day = fields.Boolean()
    service_id = fields.Many2one('generic.service', string='Service')
    request_type_id = fields.Many2one('request.type', string='Request Type')
    category_id = fields.Many2one('request.category', string='Request Category')
    department_id = fields.Many2one('hr.department', string='Department')
    author_department_id = fields.Many2one('hr.department', string='Author Department')
    user_id = fields.Many2one('res.users', string='User')
    assign_work_by_project = fields.Boolean(string='Assign Work by Project')
    assign_for_other = fields.Boolean(string='Assign For Other')
    presiding_department_id = fields.Many2one('hr.department', string='Presiding Department')
    presiding_user_id = fields.Many2one('res.users', string='Presiding User')
    project_id = fields.Many2one('project.project', string='Project')
    active = fields.Boolean(default=True)
    default_impact = fields.Selection(
        selection=AVAILABLE_IMPACTS,
        string='Critical Level', default='1'
    )
    default_urgency = fields.Selection(
        selection=AVAILABLE_URGENCIES,
        string='Priority Level', default='1'
    )
    attribute_ids = fields.Many2many('bas.attribute', 'request_schedule_bas_attribute_rel', string='Attribute')
    attribute_value_ids = fields.Many2many('bas.attribute.value', 'request_schedule_bas_attribute_value_rel',
                                           string='Attribute Value')

    request_ids = fields.One2many('request.request', 'schedule_id', 'Requests')
    last_request_id = fields.Many2one('request.request', compute='_compute_last_request_id', store=True)
    request_count = fields.Integer(compute='_compute_request_count', store=True)
    description = fields.Text(string="Description")
    is_daily = fields.Boolean(string="Daily")
    bas_limit_time = fields.Float(string="Bas Limit Time")
    sla_tag_id = fields.Many2one(comodel_name='kind.line.tag.line', string=_('SLA Tag'))
    number_of_artifacts = fields.Integer(string='Số lượng', default=1)
    expect_work_result = fields.Char(string='Kết quả công việc mong muốn')

    def _get_default_impact_label(self):
        self.ensure_one()
        if self.default_impact == '1':
            return 'Thường'
        elif self.default_impact == '2':
            return 'Quan trọng'
        elif self.default_impact == '3':
            return 'Rất quan trọng'
        else:
            return ''

    @api.depends('request_ids.create_date')
    def _compute_last_request_id(self):
        for rec in self:
            if not rec.request_ids:
                rec.last_request_id = False
                continue

            rec.last_request_id = rec.request_ids.sorted(lambda r: r.create_date)[-1]

    @api.depends('request_ids')
    def _compute_request_count(self):
        for rec in self:
            where_param = """schedule_id = {} and r.parent_id is null""".format(rec.id)
            query = """
                select count(*) 
                from request_request as r
                where %s
            """ % where_param
            self._cr.execute(query)
            count = self._cr.fetchall()
            rec.request_count = count[0][0]

    @api.model
    def create(self, vals):
        if vals.get('code', 'New') == 'New':
            vals['code'] = self.env['ir.sequence'].sudo().next_by_code('request.schedule.code')
        res = super(RequestSchedule, self).create(vals)
        return res

    @api.constrains('service_id', 'request_type_id', 'category_id', 'name', 'attribute_value_ids', 'start_date',
                    'end_date')
    def check_duplicate_record(self):
        for rec in self:
            res = {
                'service_id': rec.service_id.id,
                'request_type_id': rec.request_type_id.id,
                'category_id': rec.category_id.id,
                'title': rec.name,
                'list_attribute_value_id': rec.attribute_value_ids.ids,
                'start_date_convert': rec.start_date,
                'end_date_convert': rec.end_date,
            }
            schedule = rec.check_existing_record(res, res_id=self.id)
            if schedule:
                raise ValidationError('Trùng công việc định kỳ! ' + schedule.code + ' đã khai báo')

    def _get_published_model_action(self):
        published_model_action = super(RequestSchedule, self)._get_published_model_action()
        published_model_action.extend([
            'pin_request_schedule',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestSchedule, self)._get_model_action_permissions()
        published_action_permissions.update({
            'pin_request_schedule': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions

    def check_existing_record(self, data, res_id):
        service_id = data.get('service_id', False)
        request_type_id = data.get('request_type_id', False)
        category_id = data.get('category_id', False)
        name = data.get('title', False)
        list_attribute_value_id = data.get('list_attribute_value_id', False)
        start_date = data.get('start_date_convert', False)
        end_date = data.get('end_date_convert', False)

        domain = [
            ('service_id', '=', service_id), ('request_type_id', '=', request_type_id),
            ('category_id', '=', category_id), ('name', '=', name)
        ]
        if list_attribute_value_id:
            domain.extend([('attribute_value_ids', '=', list_attribute_value_id)])
        if res_id:
            domain.extend([('id', '!=', res_id)])

        schedules = self.search(domain)
        for schedule in schedules:
            if not schedule.end_date:
                duplicate_record = self.check_schedule_not_end_date(start_date, end_date, schedule)
                if not duplicate_record:
                    continue

                return duplicate_record
            else:
                duplicate_record = self.check_schedule_exist_end_date(start_date, end_date, schedule)
                if not duplicate_record:
                    continue

                return duplicate_record

        return False

    def check_schedule_not_end_date(self, start_date, end_date, schedule):
        if start_date >= schedule.start_date:
            return schedule
        else:
            if end_date:
                if end_date < schedule.start_date:
                    return False
                return schedule
            return schedule

    def check_schedule_exist_end_date(self, start_date, end_date, schedule):
        if end_date:
            if (start_date > schedule.start_date and end_date > schedule.start_date) or (
                    start_date < schedule.end_date and end_date < schedule.end_date):
                return False
            return schedule
        else:
            if start_date > schedule.end_date:
                return False
            return schedule

    @api.constrains('type', 'selected_week_day', 'selected_month', 'selected_day_in_month')
    def check_required_field(self):
        for rec in self:
            if rec.type == 'week':
                if not rec.selected_week_day:
                    raise ValidationError('Bạn phải chọn ít nhất một thứ trong tuần cho công việc định kỳ theo tuần!')
            else:
                if not rec.selected_month:
                    raise ValidationError('Bạn phải chọn ít nhất một tháng cho công việc định kỳ theo tháng!')
                if not rec.selected_day_in_month and not rec.last_month_day:
                    raise ValidationError(
                        'Bạn phải chọn ngày cho công việc định kỳ theo tháng và ngày bắt đầu công việc chọn từ lịch!')

    def create_request_schedule_config(self, json_value):
        title = json_value.get('title', False)
        service_id = json_value.get('service_id', False)
        request_type_id = json_value.get('request_type_id', False)
        category_id = json_value.get('category_id', False)
        user_id = json_value.get('user_id', False)
        start_date = json_value.get('start_date', False)
        end_date = json_value.get('end_date', False)
        frequency = json_value.get('frequency', False)
        selected_week_day = json_value.get('selected_week_day', False)
        selected_month = json_value.get('selected_month', False)
        selected_day_in_month = json_value.get('selected_day_in_month', False)
        assign_work_by_project = json_value.get('assign_work_by_project', False)
        project_id = json_value.get('project_id', False)
        department_id = json_value.get('department_id', False)
        author_department_id = json_value.get('author_department_id', False)
        assign_for_other = json_value.get('assign_for_other', False)
        presiding_department_id = json_value.get('presiding_department_id', False)
        presiding_user_id = json_value.get('presiding_user_id', False)
        default_impact = json_value.get('default_impact', False)
        default_urgency = json_value.get('default_urgency', False)
        last_working_day_of_month = json_value.get('last_working_day_of_month', False)
        last_month_day = json_value.get('last_month_day', False)
        description = json_value.get('request_text', False)
        is_daily = json_value.get('is_daily', False)
        assign_date = json_value.get('assign_date', False)
        deadline_date = json_value.get('deadline_date', False)
        number_of_artifacts = json_value.get('number_of_artifacts', 1)
        expect_work_result = json_value.get('expect_work_result', False)
        list_attribute_id = json_value.get('list_attribute_id', [])
        list_attribute_value_id = json_value.get('list_attribute_value_id', [])

        assign_date = datetime.strptime(assign_date, DEFAULT_SERVER_DATETIME_FORMAT)
        if deadline_date:
            deadline_date = datetime.strptime(deadline_date, DEFAULT_SERVER_DATETIME_FORMAT)

        attribute_ids = self.env['bas.attribute']
        if list_attribute_id:
            attribute_ids = self.env['bas.attribute'].search([('id', 'in', list_attribute_id)])

        attribute_value_ids = self.env['bas.attribute.value']
        if list_attribute_value_id:
            attribute_value_ids = self.env['bas.attribute.value'].search([('id', 'in', list_attribute_value_id),
                                                                          ('attribute_id', 'in', list_attribute_id)])

        #   Old Way Calculate bas_time_limit
        # tag_line = self.env['kind.line.tag.line'].search([], limit=1)
        # bas_limit_time = tag_line.sla_calendar_id.compute_working_time(assign_date, deadline_date)

        sla_rule, sla_tag, limit_time, warning_time = self.env['request.sla.rule'].get_rule(
            request_type=self.env['request.type'].search([('id', 'in', [request_type_id])]),
            request_category=self.env['request.category'].search([('id', 'in', [category_id])]),
            department=self.env['hr.department'].search([('id', 'in', [department_id])]),
            attribute_values=attribute_value_ids,
            urgency=default_urgency
        )

        if sla_tag:
            # Get sla rule if this request have a mapped configured SLA
            resource_calendar = sla_tag.sla_calendar_id
            compute_time = sla_tag.compute_time
        else:
            # If it not have any configured SLA, we will get default SLA for request type
            resource_calendar = False
            compute_time = 'calendar'

        if deadline_date:
            bas_limit_time = self.env['request.request'].calculate_working_time(
                from_date=assign_date, to_date=deadline_date,
                resource_calendar=resource_calendar, compute_time=compute_time
            )
        else:
            bas_limit_time = limit_time * 60

        selected_week_day_ids = False
        selected_month_day_ids = False
        selected_day_record_ids = False
        convert_start_date = datetime.strptime(start_date, DEFAULT_SERVER_DATE_FORMAT).date()
        convert_end_date = datetime.strptime(end_date, DEFAULT_SERVER_DATE_FORMAT).date() if end_date else False

        json_value['start_date_convert'] = convert_start_date
        json_value['end_date_convert'] = convert_end_date

        schedule = self.check_existing_record(json_value, res_id=False)
        if schedule:
            return False, False, 'Trùng công việc định kỳ! ' + schedule.code + ' đã khai báo'

        if frequency == 'week':
            domain = [('value', 'in', selected_week_day)]
            selected_week_day_ids = self.env['schedule.week.day'].search(domain).ids

            if not selected_week_day_ids:
                return False, False, 'Bạn phải chọn ít nhất một thứ trong tuần cho công việc định kỳ theo tuần!'
        else:
            domain = [('value', 'in', selected_month)]
            selected_month_day_ids = self.env['schedule.month'].search(domain).ids

            if not selected_month_day_ids:
                return False, False, 'Bạn phải chọn ít nhất một tháng cho công việc định kỳ theo tháng!'

            day_domain = [('value', 'in', selected_day_in_month)]
            selected_day_record_ids = self.env['schedule.month.day'].search(day_domain).ids

            if last_working_day_of_month:
                res_id = self.env.ref('ai_request_schedule.last_working_day_of_month').id
                selected_day_record_ids.append(res_id)

            if not selected_day_record_ids and not last_month_day:
                return False, False, 'Bạn phải chọn ngày cho công việc định kỳ theo tháng và ngày bắt đầu công việc chọn từ lịch!'

        vals = {
            "name": title,
            "service_id": service_id,
            "request_type_id": request_type_id,
            "category_id": category_id,
            "user_id": user_id,
            "type": frequency,
            "start_date": convert_start_date,
            "end_date": convert_end_date,
            "selected_week_day": selected_week_day_ids,
            "selected_month": selected_month_day_ids,
            "selected_day_in_month": selected_day_record_ids,
            "last_month_day": last_month_day,
            "default_impact": default_impact,
            "default_urgency": default_urgency,
            "description": description,
            'attribute_ids': [(6, 0, [i for i in attribute_ids.ids])],
            'attribute_value_ids': [(6, 0, [i for i in attribute_value_ids.ids])],
            'is_daily': is_daily,
            'bas_limit_time': bas_limit_time,
            'author_department_id': author_department_id,
            'number_of_artifacts': number_of_artifacts,
            'sla_tag_id': sla_tag.id if sla_tag else False,
            'expect_work_result': expect_work_result,
        }

        if assign_work_by_project:
            vals['assign_work_by_project'] = True
            vals['project_id'] = project_id
        else:
            vals["department_id"] = department_id

        if assign_for_other:
            vals['assign_for_other'] = True
            vals['presiding_department_id'] = presiding_department_id
            vals['presiding_user_id'] = presiding_user_id

        record = self.env['request.schedule'].create(vals)
        return True, record.id, 'Tạo công việc định kỳ thành công'

    def prepare_domain_list(self, json_value):
        active = json_value.get('active', None)
        request_type_id = json_value.get('request_type_id', False)
        category_id = json_value.get('category_id', False)
        category_ids = json_value.get('category_ids', False)
        service_id = json_value.get('service_id', False)
        create_date = json_value.get('create_date', False)
        create_uid = json_value.get('create_uid', False)
        frequency_type = json_value.get('frequency_type', False)
        user_id = json_value.get('user_id', False)
        limit = json_value.get('limit', False)
        category_keyword = json_value.get('category_keyword', False)
        request_type_keyword = json_value.get('request_type_keyword', False)
        keyword = json_value.get('keyword', False)
        default_impact = json_value.get('default_impact', False)
        keyword_impact = json_value.get('keyword_impact', False)
        department_id = json_value.get('department_id', False)
        author_department_ids = json_value.get('author_department_ids', False)
        default_urgency = json_value.get('default_urgency', False)
        from_date = json_value.get('from_date', False)
        to_date = json_value.get('to_date', False)
        effective_from_date = json_value.get('effective_from_date', False)
        effective_to_date = json_value.get('effective_to_date', False)
        assign_department_ids = json_value.get('assign_department_ids', False)

        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        if from_date:
            convert_from_date = datetime.strptime(from_date, DEFAULT_SERVER_DATE_FORMAT).date()
            convert_from_date = datetime.combine(convert_from_date, datetime.min.time()) - timedelta(hours=diff_hour)
        else:
            convert_from_date = False

        if to_date:
            convert_to_date = datetime.strptime(to_date, DEFAULT_SERVER_DATE_FORMAT).date()
            convert_to_date = datetime.combine(convert_to_date, datetime.max.time()) - timedelta(hours=diff_hour)
        else:
            convert_to_date = False

        domain = []
        if request_type_id:
            domain.extend([('request_type_id', '=', request_type_id)])
        if request_type_keyword:
            domain.extend([('request_type_id.name', 'ilike', request_type_keyword)])
        if category_id:
            domain.extend([('category_id', '=', category_id)])
        if category_ids:
            domain.extend([('category_id', 'in', category_ids)])
        if category_keyword:
            domain.extend([('category_keyword.name', 'ilike', category_keyword)])
        if service_id:
            domain.extend([('service_id', '=', service_id)])
        if create_date:
            convert_date = datetime.strptime(create_date, DEFAULT_SERVER_DATE_FORMAT).date()
            start_date = datetime.combine(convert_date, datetime.min.time()) - timedelta(hours=diff_hour)
            end_date = datetime.combine(convert_date, datetime.max.time()) - timedelta(hours=diff_hour)
            domain.extend([('create_date', '>=', start_date), ('create_date', '<=', end_date)])
        if from_date:
            domain.extend([('create_date', '>=', convert_from_date)])
        if to_date:
            domain.extend([('create_date', '<=', convert_to_date)])
        if effective_from_date:
            domain.extend([('start_date', '>=', effective_from_date)])
        if effective_to_date:
            domain.extend([('end_date', '<=', effective_to_date)])
        if assign_department_ids and isinstance(assign_department_ids, list):
            domain.extend([('department_id', 'in', assign_department_ids)])
        if author_department_ids and isinstance(author_department_ids, list):
            domain.extend([('author_department_id', 'in', author_department_ids)])
        if create_uid:
            domain.extend([('create_uid', '=', create_uid)])
        if frequency_type:
            domain.extend([('type', '=', frequency_type)])
        if user_id:
            domain.extend([('user_id', '=', user_id)])
        if department_id:
            domain.extend([('department_id', '=', department_id)])
        if default_impact:
            domain.extend([('default_impact', '=', default_impact)])
        if default_urgency:
            domain.extend([('default_impact', '=', default_urgency)])
        if keyword_impact:
            domain.extend([('default_impact', 'ilike', str(keyword_impact))])
        if keyword:
            domain.extend(['|', ('code', 'ilike', keyword), ('name', 'ilike', keyword)])
        if active is None:
            domain.extend(['|', ('active', '=', True), ('active', '=', False)])
        else:
            if active:
                domain.extend([('active', '=', True)])
            else:
                domain.extend([('active', '=', False)])
        return domain

    def get_request_schedule_list(self, json_value):
        page = json_value.get('page', False)
        limit = json_value.get('limit', False)
        sort = json_value.get('sort', False)
        if not sort:
            sort = 'create_date desc'
        get_avatar = json_value.get('get_avatar', False)

        if sort and 'request_name' in sort:
            sort = sort.replace("request_name", "name")

        if limit and int(limit) > 100 or int(limit) <= 0:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
            }
            return res
        domain = self.prepare_domain_list(json_value)
        domain = self.apply_security_rule(domain)

        offset = limit * (page - 1)
        # schedule_list = self.search(domain, limit=limit, offset=offset, order=sort)
        # total_record = self.search(domain, count=True)

        query = self.env['request.schedule']._where_calc(domain)
        tables, where_clause, where_params = query.get_sql()

        # Verify order statements - Prevent SQL injection on `sort` parameter
        # These fields name in `sort` will be verified by system to make sure it do not contain any malicious sql
        order_elements = self._generate_order_by_inner(self._table, sort, query)
        qualified_order_statement = ', '.join(order_elements)

        query = f'''
                        SELECT rs.id, ipr.id
                        FROM request_schedule rs
                        LEFT JOIN information_pin_record ipr
                        ON rs.id = ipr.pin_record_id AND ipr.user_id = %s AND ipr.res_model = 'request.schedule'
                        WHERE {where_clause.replace('request_schedule', 'rs')}
                        ORDER BY {qualified_order_statement.replace('request_schedule', 'rs')}
                        LIMIT %s
                        OFFSET %s
                        '''

        params = [self.env.uid] + where_params + [limit, offset]
        self._cr.execute(query, params)
        result_ids = self._cr.fetchall()

        self.env.cr.execute(
            f'''
                                        SELECT COUNT(id)
                                        FROM request_schedule
                                        WHERE {where_clause}
                                        ''',
            where_params
        )
        result_total = self.env.cr.fetchone()
        total_record = result_total[0]

        data = []

        for record in result_ids:
            rec = self.browse(record[0])
            work_amount = len(rec.job_ids.filtered(lambda rec: rec.state == 'done'))
            if 'month_end_working_day' in rec.selected_day_in_month.mapped('value'):
                selected_day_list = rec.selected_day_in_month.mapped('value').remove('month_end_working_day')
                last_working_day_of_month = True
            else:
                selected_day_list = rec.selected_day_in_month.mapped('value')
                last_working_day_of_month = False

            create_user = {
                "id": rec.create_uid.id,
                "name": rec.create_uid.name or '',
                "login": rec.create_uid.login,
            }

            department = {
                "id": rec.department_id.id,
                "name": rec.department_id.name,
            }

            author_department = {
                "id": rec.author_department_id.id or rec.department_id.id,
                "name": rec.author_department_id.name or rec.department_id.name,
            }

            category = {
                "id": rec.category_id.id,
                "name": rec.category_id.name,
            }

            user = {
                "id": rec.user_id.id,
                "name": rec.user_id.name or '',
                "login": rec.user_id.login,
            }

            if get_avatar:
                user['avatar'] = rec.user_id.get_avatar_url() or ''
                create_user['avatar'] = rec.create_uid.get_avatar_url() or ''

            is_priority = False
            search_pin_request = self.env['information.pin.record'].search(
                [('pin_record_id', '=', rec.id), ('user_id', '=', self.env.uid),
                 ('res_model', '=', 'request.schedule')], limit=1)
            if search_pin_request:
                is_priority = True

            res = {
                "id": rec.id,
                "code": rec.code,
                "active": rec.active,
                "request_name": rec.name,
                "service_id": rec.service_id.id,
                "request_type_id": rec.request_type_id.id,
                "type": rec.type,
                "start_date": rec.start_date,
                "end_date": rec.end_date,
                "is_priority": is_priority,
                "selected_week_day": rec.selected_week_day.mapped('value'),
                "selected_month": rec.selected_month.mapped('value'),
                "selected_day_in_month": selected_day_list,
                "assign_work_by_project": rec.assign_work_by_project,
                "project_id": rec.project_id.id,
                'assign_for_other': rec.assign_for_other,
                "presiding_department_id": rec.presiding_department_id.id,
                "presiding_user_id": rec.presiding_user_id.id,
                "last_working_day_of_month": last_working_day_of_month,
                "last_month_day": rec.last_month_day,
                "work_amount": work_amount,
                "default_impact": rec.default_impact,
                "default_urgency": rec.default_urgency,
                "create_date": rec.create_date,
                "last_request_id": {
                    'id': rec.last_request_id.id,
                    'name': rec.last_request_id.name
                },
                "request_count": rec.request_count,
                "number_of_artifacts": rec.number_of_artifacts,
            }
            res['create_user'] = create_user
            res['department'] = department
            res['author_department'] = author_department
            res['category'] = category
            res['user'] = user
            data.append(res)

        last_page = total_record <= offset + limit

        result = {
            'RESULT': 'SUCCESS',
            'total_record': total_record,
            'list_record': data,
            'last_page': last_page
        }

        return result

    def get_request_schedule_detail(self, json_value):
        schedule_id = json_value.get('schedule_id', False)
        type = json_value.get('type', False)

        if not schedule_id:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Thiếu param schedule_id!'
            }

        domain = [('id', '=', schedule_id), '|', ('active', '=', False),
                  ('active', '=', True)]
        record = self.search(domain)
        if not record:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không tìm thấy schedule phù hợp!'
            }

        selected_day_in_month_value = record.selected_day_in_month.mapped('value')
        if 'month_end_working_day' in selected_day_in_month_value:
            selected_day_in_month_value.remove('month_end_working_day')
            selected_day_in_month = True
        else:
            selected_day_in_month = False

        domain = [('res_model', '=', 'request.schedule'), ('res_id', '=', schedule_id)]
        attachments = self.env['ir.attachment'].search(domain)

        list_attachment = []
        web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        for attachment in attachments:
            ir_att_url = attachment.local_url
            attachment_url = (web_base_url or '') + (ir_att_url or '')

            data = {
                'file_name': attachment.name,
                'file': attachment.store_fname,
                'url': attachment_url
            }
            list_attachment.append(data)

        create_user = {
            "id": record.create_uid.id,
            "name": record.create_uid.name or '',
            'avatar': record.create_uid.image_1920 or '',
            'login': record.create_uid.login,
        }

        request_type = {
            "id": record.request_type_id.id,
            "name": record.request_type_id.name,
        }

        service = {
            "id": record.service_id.id,
            "name": record.service_id.name,
        }

        presiding_department_id = {
            "id": record.presiding_department_id.id if record.presiding_department_id else False,
            "name": record.presiding_department_id.name if record.presiding_department_id else False,
        }

        presiding_user_id = {
            "id": record.presiding_user_id.id if record.presiding_user_id else False,
            "name": record.presiding_user_id.name if record.presiding_user_id else False,
        }

        project_id = {
            "id": record.project_id.id if record.project_id else False,
            "name": record.project_id.name if record.project_id else False,
        }

        department = {
            "id": record.department_id.id,
            "name": record.department_id.name,
        }

        author_department = {
            "id": record.author_department_id.id or record.department_id.id,
            "name": record.author_department_id.name or record.department_id.name,
        }

        category = {
            "id": record.category_id.id,
            "name": record.category_id.name,
        }

        user = {
            "id": record.user_id.id,
            "name": record.user_id.name,
            'avatar': record.user_id.image_1920 or '',
            'login': record.user_id.login,
        }

        attributes = []
        if record.attribute_ids:
            for rec in record.attribute_ids:
                data = {
                    "id": rec.id,
                    "name": rec.name or ''
                }
                attributes.append(data)

        if record.attribute_value_ids:
            for rec in record.attribute_value_ids:
                att_line = self.env['bas.attribute.line'].search([('attribute_value_id', '=', rec.id)])
                if not att_line:
                    continue

                attribute = self.env['bas.attribute'].search([('line_ids', '=', att_line.id)])
                if not attribute:
                    continue

                attribute_id = attribute.id
                for att in attributes:
                    if att['id'] != attribute_id:
                        continue

                    att['attribute_value'] = {
                        'id': rec.id,
                        'name': rec.name
                    }

        is_priority = False
        search_pin_request = self.env['information.pin.record'].search(
            [('pin_record_id', '=', record.id), ('user_id', '=', self.env.uid), ('res_model', '=', 'request.request')],
            limit=1)
        if search_pin_request:
            is_priority = True

        res = {
            "id": record.id,
            "code": record.code,
            "active": record.active,
            "request_name": record.name,
            "type": record.type,
            "start_date": record.start_date,
            "end_date": record.end_date,
            "is_priority": is_priority,
            "selected_week_day": record.selected_week_day.mapped('value'),
            "selected_month": record.selected_month.mapped('value'),
            "selected_day_in_month": selected_day_in_month_value,
            "last_month_day": record.last_month_day,
            "assign_work_by_project": record.assign_work_by_project,
            'assign_for_other': record.assign_for_other,
            "last_working_day_of_month": selected_day_in_month,
            "default_impact": record.default_impact,
            "default_urgency": record.default_urgency,
            "description": record.description,
            "create_date": record.create_date,
            "number_of_artifacts": record.number_of_artifacts,
            "expect_work_result": record.expect_work_result or '',
            "is_daily": record.is_daily
        }
        res['create_user'] = create_user
        res['department'] = department
        res['author_department'] = author_department
        res['category'] = category
        res['user'] = user
        res['request_type'] = request_type
        res['service'] = service
        res['presiding_department_id'] = presiding_department_id
        res['presiding_user_id'] = presiding_user_id
        res['project_id'] = project_id
        res['attributes'] = attributes
        res['attachments'] = list_attachment

        if type == 'copy':
            assign_date, deadline_date, diff_hour = record.get_deadline_date_from_schedule()
            diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
            assign_date = assign_date + timedelta(hours=diff_hour)
            deadline_date = deadline_date + timedelta(hours=diff_hour)

            res['assign_date'] = assign_date
            res['deadline_date'] = deadline_date

        return {
            'RESULT': 'SUCCESS',
            'MESSAGE': 'Lấy thông tin chi tiết công việc định kỳ thành công!',
            'DATA': res
        }

    def modify_request_schedule(self, json_value):
        schedule_id = json_value.get('schedule_id', False)
        selected_week_day = json_value.get('selected_week_day', False)
        selected_month = json_value.get('selected_month', False)
        selected_day_in_month = json_value.get('selected_day_in_month', False)
        start_date = json_value.get('start_date', False)
        end_date = json_value.get('end_date', None)
        frequent_type = json_value.get('type', False)
        active = json_value.get('active', None)
        last_working_day_of_month = json_value.get('last_working_day_of_month', None)
        last_month_day = json_value.get('last_month_day', None)
        is_daily = json_value.get('is_daily', None)
        default_impact = json_value.get('default_impact', None)
        number_of_artifacts = json_value.get('number_of_artifacts', None)
        expect_work_result = json_value.get('expect_work_result', None)

        if not schedule_id:
            return 'ERROR', 'Thiếu param schedule_id!'

        domain = [('id', '=', schedule_id), ('create_uid', '=', self.env.user.id), '|', ('active', '=', False),
                  ('active', '=', True)]
        record = self.search(domain)
        if not record:
            return 'ERROR', 'Không tìm thấy schedule phù hợp!'

        vals = {}

        if 'last_month_day' in json_value.keys():
            vals['last_month_day'] = json_value['last_month_day']

        if start_date:
            convert_start_date = datetime.strptime(start_date, DEFAULT_SERVER_DATE_FORMAT).date()
            vals['start_date'] = convert_start_date

        if end_date is not None:
            if end_date:
                convert_end_date = datetime.strptime(end_date, DEFAULT_SERVER_DATE_FORMAT).date()
                vals['end_date'] = convert_end_date
            else:
                vals['end_date'] = False

        if frequent_type:
            vals['type'] = frequent_type

        if selected_week_day:
            domain = [('value', 'in', selected_week_day)]
            selected_week_day_ids = self.env['schedule.week.day'].search(domain).ids

            vals['selected_week_day'] = selected_week_day_ids

        if selected_month:
            domain = [('value', 'in', selected_month)]
            selected_month_ids = self.env['schedule.month'].search(domain).ids

            vals['selected_month'] = selected_month_ids

        if selected_day_in_month:
            domain = [('value', 'in', selected_day_in_month)]
            selected_day_in_month_ids = self.env['schedule.month.day'].search(domain).ids

            vals['selected_day_in_month'] = selected_day_in_month_ids

        if active is not None:
            vals['active'] = active

        if last_working_day_of_month is not None:
            res_id = self.env.ref('ai_request_schedule.last_working_day_of_month').id
            if last_working_day_of_month:
                if 'selected_day_in_month' not in vals:
                    vals['selected_day_in_month'] = []
                vals['selected_day_in_month'].append(res_id)
            else:
                if 'selected_day_in_month' in vals:
                    if res_id in vals['selected_day_in_month']:
                        vals['selected_day_in_month'].remove(res_id)
                else:
                    record.last_month_day = True
                    record.selected_day_in_month = False

        if is_daily is not None:
            if is_daily:
                vals['is_daily'] = True
            else:
                vals['is_daily'] = False
        if default_impact is not None:
            vals['default_impact'] = default_impact
        if number_of_artifacts is not None:
            vals['number_of_artifacts'] = number_of_artifacts
        if expect_work_result is not None:
            vals['expect_work_result'] = expect_work_result

        if 'start_date' in vals or 'end_date' in vals:
            res = {
                'service_id': record.service_id.id,
                'request_type_id': record.request_type_id.id,
                'category_id': record.category_id.id,
                'title': record.name,
                'list_attribute_value_id': record.attribute_value_ids.ids,
            }
            if 'start_date' in vals:
                res['start_date_convert'] = vals['start_date']
                res['end_date_convert'] = record.end_date
            if 'end_date' in vals:
                res['start_date_convert'] = record.start_date
                res['end_date_convert'] = vals['end_date']

            schedule = self.check_existing_record(res, res_id=schedule_id)
            if schedule:
                return 'ERROR', 'Trùng công việc định kỳ! ' + schedule.code + ' đã khai báo'

        record.write(vals)
        msg = 'Chỉnh sửa cấu hình công việc thành công'
        if 'active' in json_value and not active:
            msg = 'Đã huỷ thành công'
        return 'SUCCESS', msg

    # Old Function Calculate Deadline Request Schedule
    # def get_deadline_date_from_schedule(self):
    #     tag_line = self.env['kind.line.tag.line'].search([], limit=1)
    #     diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
    #     assign_date = datetime.now() + timedelta(hours=diff_hour)
    #     sla_time = self.bas_limit_time
    #     deadline_date = tag_line._get_deadline_date(assign_date, 'cus', sla_time)
    #
    #     return assign_date, deadline_date, diff_hour

    #   Function Calls New Function To Calculate Deadline Request For Request Schedule
    def get_deadline_date_from_schedule(self):
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_hour_time = timedelta(hours=diff_hour)
        bas_from_date = datetime.now()
        if self.sla_tag_id:
            deadline_date = self.sla_tag_id.sla_calendar_id.compute_working_day(
                from_datetime=bas_from_date + diff_hour_time,
                delta=self.sla_tag_id.limit_time * 60)
        else:
            deadline_date = self.env.user.company_id.resource_calendar_id.compute_working_day(
                from_datetime=bas_from_date + diff_hour_time,
                delta=self.bas_limit_time)

        deadline_date = deadline_date - timedelta(hours=diff_hour)

        return bas_from_date, deadline_date, diff_hour

    def generate_task(self):
        self.ensure_one()
        assign_date, deadline_date, diff_hour = self.get_deadline_date_from_schedule()

        if isinstance(deadline_date, str):
            deadline_date = datetime.strftime(deadline_date, '%Y-%m-%d %H:%M:%S')
        elif isinstance(deadline_date, datetime):
            pass
        else:
            raise ValidationError("Định dạng Deadline không đúng!")

        vals = {
            "assign_department_id": self.department_id.id,
            "category_id": self.category_id.id,
            "service_id": self.service_id.id,
            "type_id": self.request_type_id.id,
            "user_id": self.user_id.id,
            "name_request": self.name,
            "date_assigned": assign_date,
            "type": "task",
            "author_department_id": self.author_department_id.id or self.department_id.id,
            "created_by_id": self.env.user.id,
            "date_created": datetime.now(),
            "list_attribute_id": self.attribute_ids.ids,
            "list_attribute_value_id": self.attribute_value_ids.ids,
            "default_impact": self.default_impact,
            "default_urgency": self.default_urgency,
            "request_text": self.description,
            "number_of_artifacts": self.number_of_artifacts,
            "expect_work_result": self.expect_work_result or '',
            "deadline_date": deadline_date,
            "sla_tag_id": self.sla_tag_id.id if self.sla_tag_id else False
        }

        request_record = self.env['request.request'].with_user(self.env.user).with_context(
            default_schedule_id=self.id).action_create(
            vals)

        attachments = self.get_attachment_from_schedule()
        if attachments:
            self.add_attachment_for_request(attachments, request_record.id)

        return request_record

    def get_attachment_from_schedule(self):
        domain = [('res_model', '=', 'request.schedule'), ('res_id', '=', self.id)]
        attachments = self.env['ir.attachment'].search(domain)

        return attachments

    def add_attachment_for_request(self, attachments, request_id):
        for attachment in attachments:
            vals = {
                "res_model": "request.request",
                "res_id": request_id,
                "name": attachment.name,
                "store_fname": attachment.store_fname,
                "type": "binary",
                "datas": attachment.datas,
                "public": True
            }
            self.env['ir.attachment'].create(vals)

    @api.model
    def apply_security_rule(self, domain):
        if self.env.user.has_permission(
                'sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
            domain = expression.AND([
                domain,
                ['|', '|',
                 ('department_id', 'in',
                  [self.env.user.current_department_id.id] + self.env.user.current_department_id.child_ids.ids),
                 ('user_id', '=', self.env.user.id),
                 ('create_uid', '=', self.env.user.id),
                 ]])

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
            domain = expression.AND([domain, ['|', '|',
                                              ('department_id', '=', self.env.user.current_department_id.id),
                                              ('user_id', '=', self.env.user.id),
                                              ('create_uid', '=', self.env.user.id),
                                              ]])

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
            domain = expression.AND([domain, ['|',
                                              ('user_id', '=', self.env.user.id),
                                              ('create_uid', '=', self.env.user.id),
                                              ]])
        return domain

    @api.model
    def search(self, args, offset=0, limit=None, order=None, count=False):
        args = self.apply_security_rule(args)
        res = super().search(args=args, offset=offset, limit=limit, order=order, count=count)
        return res

    @api.model
    def upload_attachment_file(self, attachments, schedule_id):
        if not schedule_id:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Thiếu param schedule!',
            }

        self._check_permission_upload_file(self.env.user.id, schedule_id)

        for att in attachments:
            vals = {
                "res_model": "request.schedule",
                "res_id": schedule_id,
                "name": att.filename,
                "type": "binary",
                "datas": base64.b64encode(att.stream.read()),
                "public": True
            }
            self.env['ir.attachment'].create(vals)

        return {
            'RESULT': 'SUCCESS',
            'MESSAGE': 'Thêm file thành công',
        }

    def _check_permission_upload_file(self, user_id, schedule_id) -> None:
        if not user_id:
            raise PermissionError('Vui lòng đăng nhập!')

        request_schedule = self.search([('id', '=', schedule_id)])
        if not request_schedule or request_schedule.user_id.id != user_id:
            raise PermissionError('Bạn không có quyền thực hiện hành động này!')

    def pin_request_schedule(self, is_priority=None):
        if is_priority is not None:
            pin_request = self.env['information.pin.record'].search(
                [('res_model', '=', "request.schedule"), ('pin_record_id', '=', self.id),
                 ('user_id', '=', self.env.uid)], limit=1)
            if is_priority:
                if pin_request:
                    return True
                self.env['information.pin.record'].create({
                    'res_model': "request.schedule",
                    'pin_record_id': self.id,
                    'user_id': self.env.uid
                })
            else:
                if pin_request:
                    pin_request.unlink()
        return True


class ScheduleWeekDay(models.Model):
    _name = 'schedule.week.day'
    _description = 'Schedule Week Day Value'

    name = fields.Char()
    value = fields.Char()


class ScheduleMonth(models.Model):
    _name = 'schedule.month'
    _description = 'Schedule Month Value'

    name = fields.Char()
    value = fields.Char()


class ScheduleMonthDay(models.Model):
    _name = 'schedule.month.day'
    _description = 'Schedule Month Day Value'

    name = fields.Char()
    value = fields.Char()
