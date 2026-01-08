from odoo import models, fields, api
from odoo.exceptions import ValidationError


class RequestRequest(models.Model):
    _inherit = 'request.request'

    kpi_objective_year_main_id = fields.Many2one('kpi.objective.year.main',
                                                 string='Mục tiêu')
    kpi_plan_id = fields.Many2one('kpi.plan.month.main',
                                  string='Kế hoạch tháng')
    kpi_assign_id = fields.Many2one('kpi.assign.month.main',
                                    string='Bảng giao KPI')
    # phục vụ cho gant chart KH công việc và bảng giao
    execution_start_date = fields.Date(string="Ngày bắt đầu thực hiện")
    execution_end_date = fields.Date(string="Ngày hoàn thành thực hiện")
    expect_work_result = fields.Char(string="Kết quả công việc mong muốn")
    request_progress = fields.Float(string="Tiến độ công việc", default=0)
    report_period_id = fields.Many2one('kpi.masterdata.report.period',
                                       string='Kỳ báo cáo')
    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                        string='Kỳ kế hoạch')
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm')
    kpi_id = fields.Many2one('kpi.masterdata.kpi', 'Danh mục KPI/ Chỉ tiêu')

    def get_display_request_progress(self):
        self.ensure_one()
        request_progress = 0
        if not self.child_ids:
            #Khi user click "Không đồng ý" (action_reject) -> status = 'flag_reject' -> hiển thị 100%
            if self.status == 'flag_reject':
                request_progress = 100
            # Khi flag_closed_change_status == 'refuse_request_request' (từ action_refuse_request_request)
            elif self.flag_closed_change_status == 'refuse_request_request':
                request_progress = 100
            #Đóng hoặc duyệt -> 100%
            elif self.status == 'closed' or self.flag_closed_change_status == 'approved_request_request':
                request_progress = 100
            #Khi từ chối xác nhận hoàn thành (status = 'refuse_done'), reset tiến độ về 0%
            elif self.status == 'refuse_done':
                request_progress = 0
            # Hủy -> 0%
            elif self.status == 'flag_cancel':
                request_progress = 0
            else:
                request_progress = self.request_progress
        else:
            total_percent = 0
            for child in self.child_ids:
                total_percent += child.get_display_request_progress()
            if total_percent > 0:
                request_progress = round(total_percent / len(self.child_ids))
        return request_progress

    def _prepare_request_update_vals(self, api_vals):
        update_vals = super(RequestRequest, self)._prepare_request_update_vals(
            api_vals)
        if 'expect_work_result' in api_vals:
            update_vals['expect_work_result'] = api_vals['expect_work_result']
        if 'request_progress' in api_vals:
            update_vals['request_progress'] = api_vals['request_progress']
        if 'report_period_id' in api_vals:
            update_vals['report_period_id'] = api_vals['report_period_id']
        if 'yearly_period_id' in api_vals:
            update_vals['yearly_period_id'] = api_vals['yearly_period_id']
        if 'monthly_period_id' in api_vals:
            update_vals['monthly_period_id'] = api_vals['monthly_period_id']
        if 'kpi_id' in api_vals:
            update_vals['kpi_id'] = api_vals['kpi_id']
        return update_vals

    def get_request_detail_data(self, get_children=False, limit_recs=False):
        data = super(RequestRequest, self).get_request_detail_data(get_children,
                                                                   limit_recs)
        data.update(expect_work_result=self.expect_work_result or '')
        data.update(report_period_id=self.report_period_id.get_detail())
        data.update(monthly_period_id=self.monthly_period_id.get_detail())
        data.update(yearly_period_id=self.yearly_period_id.get_detail())
        data.update(request_progress=self.get_display_request_progress())
        kpi_id = {
            'id': self.kpi_id.id or 0,
            'name': self.kpi_id.kpi_name or '',
            'code': self.kpi_id.kpi_code or '',
        }
        data.update(kpi_id=kpi_id)
        return data

    def clone_request(self, source_id, user, **kwargs):
        res = super(RequestRequest, self).clone_request(source_id, user,
                                                        **kwargs)
        if 'clone_request' not in res:
            return res

        request = self.search([('id', '=', source_id)])
        if not request.id:
            return res

        res['clone_request'].update(
            expect_work_result=request.expect_work_result or '',
        )
        return res

    def _prepare_request_vals_from_api(self, api_vals, author_department):
        result = super(RequestRequest, self)._prepare_request_vals_from_api(
            api_vals, author_department)
        result['kpi_objective_year_main_id'] = api_vals.get(
            'kpi_objective_year_main_id', False)
        result['kpi_plan_id'] = api_vals.get('kpi_plan_id', False)
        result['execution_start_date'] = api_vals.get('execution_start_date',
                                                      False)
        result['execution_end_date'] = api_vals.get('execution_end_date', False)
        result['kpi_assign_id'] = api_vals.get('kpi_assign_id', False)
        result['expect_work_result'] = api_vals.get('expect_work_result', False)
        result['report_period_id'] = api_vals.get('report_period_id', False)
        result['yearly_period_id'] = api_vals.get('yearly_period_id', False)
        result['monthly_period_id'] = api_vals.get('monthly_period_id', False)
        result['kpi_id'] = api_vals.get('kpi_id', False)
        return result

    def get_request_detail_data_v2(self, get_children=False, limit_recs=False):
        res = super(RequestRequest, self).get_request_detail_data_v2(
            get_children, limit_recs)
        res["objective_data"] = {
            "id": self.root_request_id.kpi_objective_year_main_id.id or 0,
            "service_ids": self.root_request_id.kpi_objective_year_main_id.service_ids.ids or [],
            "yearly_period_id": self.root_request_id.kpi_objective_year_main_id.yearly_period_id.id or 0,
            "department_id": self.root_request_id.kpi_objective_year_main_id.department_id.id or 0
        }
        res["plan_data"] = {
            "id": self.root_request_id.kpi_plan_id.id or 0,
            "version": self.root_request_id.kpi_plan_id.version or '',
        }
        res["assign_data"] = {
            "id": self.root_request_id.kpi_assign_id.id or 0,
            "version": self.root_request_id.kpi_assign_id.version or '',
        }
        res["report_period_id"] = self.report_period_id.get_detail()
        res["monthly_period_id"] = self.monthly_period_id.get_detail()
        res["yearly_period_id"] = self.yearly_period_id.get_detail()
        res["request_progress"] = self.get_display_request_progress()
        res["kpi_id"] = {
            'id': self.kpi_id.id or 0,
            'name': self.kpi_id.kpi_name or '',
            'code': self.kpi_id.kpi_code or '',
        }
        res["expect_work_result"] = self.expect_work_result or ''
        return res

    def write(self, vals):
        res = super(RequestRequest, self).write(vals)
        if 'status' in vals or 'flag_closed_change_status' in vals or 'stage_id' in vals:
            for request in self:
                if request.status == 'closed' and request.flag_closed_change_status == 'approved_request_request':
                    if request.kpi_objective_year_main_id:
                        request.inactive_old_kpi_objective()
                    if request.kpi_plan_id:
                        request.inactive_old_kpi_plan()
                    if request.kpi_assign_id:
                        request.inactive_old_kpi_assign()
        return res

    def inactive_old_kpi_objective(self):
        if self.kpi_objective_year_main_id:
            active_objectives = self.env['kpi.objective.year.main'].search(
                [('state', '=', 'active'), ('department_id', '=',
                                            self.kpi_objective_year_main_id.department_id.id),
                 ('id', '!=', self.kpi_objective_year_main_id.id),
                 ('yearly_period_id', '=',
                  self.kpi_objective_year_main_id.yearly_period_id.id)])
            if active_objectives:
                active_objectives.write({'inactive': True})

    def inactive_old_kpi_plan(self):
        if self.kpi_plan_id:
            active_plan = self.env['kpi.plan.month.main'].search(
                [('state', '=', 'active'), ('department_id', '=',
                                            self.kpi_plan_id.department_id.id),
                 ('id', '!=', self.kpi_plan_id.id),
                 ('monthly_period_id', '=',
                  self.kpi_plan_id.monthly_period_id.id)])
            if active_plan:
                active_plan.write({'inactive': True})

    def inactive_old_kpi_assign(self):
        if self.kpi_assign_id:
            active_assign = self.env['kpi.assign.month.main'].search(
                [('state', '=', 'active'), ('department_id', '=',
                                            self.kpi_assign_id.department_id.id),
                 ('id', '!=', self.kpi_assign_id.id),
                 ('monthly_period_id', '=',
                  self.kpi_assign_id.monthly_period_id.id)])
            if active_assign:
                active_assign.write({'inactive': True})

    def get_views(self, view_type='web'):
        res = super().get_views(view_type=view_type)
        # SUAP-1435
        if self.type == 'cms':
            buttons = res.get('buttons', [])
            if self.flag_closed_change_status in ['approved_request_request',
                                                  'refuse_request_request'] or self.status == 'flag_reject':
                for button in buttons:
                    if button.get('key') not in ['rating_department',
                                                 'rate_user', 'invite_rating',
                                                 'download_report',
                                                 'adjust_sla',
                                                 'action_un_private',
                                                 'action_make_private',
                                                 'department_reviews',
                                                 'personal_reviews',
                                                 'add_file_attachments']:
                        buttons.remove(button)
            else:
                for button in buttons:
                    if button.get(
                            'key') == 'action_refuse_after_approved_request_request':
                        buttons.remove(button)
        return res

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'update_kpi_info',
            'get_request_kpi_list',
            'test_get_progress_debug',  # API test để debug tiến độ
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'update_kpi_info': [
                'sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_kpi_list': [
                'sz2_servicedesk_customize.res_permissions_request_general'],
            'test_get_progress_debug': [
                'sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions

    def test_get_progress_debug(self, request_id):
        """
        API test để debug progress display - BUG 1 & BUG 2
        
        Usage:
            POST /api/v1/test_get_progress_debug
            Body: {"request_id": 123}
        
        Returns:
            {
                "request_id": 123,
                "request_name": "...",
                "status": "flag_reject",
                "flag_closed_change_status": null,
                "request_progress": 20,
                "display_progress": 100,
                "has_children": false,
                "debug_info": {
                    "started": false,
                    "waiting_done": false,
                    "refuse_done": false,
                    "closed": false,
                    "flag_active": false,
                    "flag_reject": true,
                    "flag_cancel": false,
                    "stage_name": "...",
                    "stage_code": "...",
                    "matched_condition": "flag_reject -> 100%"
                }
            }
        """
        request = self.browse(request_id)
        
        if not request.exists():
            return {
                'success': False,
                'message': f'Request ID {request_id} không tồn tại!'
            }
        
        # Get display progress
        display_progress = request.get_display_request_progress()
        
        # Determine which condition was matched
        matched_condition = "unknown"
        if not request.child_ids:
            if request.status == 'flag_reject':
                matched_condition = "BUG FIX 1: flag_reject -> 100%"
            elif request.flag_closed_change_status == 'refuse_request_request':
                matched_condition = "refuse_request_request -> 100%"
            elif request.status == 'closed' or request.flag_closed_change_status == 'approved_request_request':
                matched_condition = "closed/approved -> 100%"
            elif request.status == 'refuse_done':
                matched_condition = "BUG FIX 2: refuse_done -> 0%"
            elif request.status == 'flag_cancel':
                matched_condition = "flag_cancel -> 0%"
            else:
                matched_condition = f"default -> request_progress = {request.request_progress}%"
        else:
            matched_condition = f"has_children -> average of {len(request.child_ids)} children"
        
        return {
            'success': True,
            'data': {
                'request_id': request.id,
                'request_name': request.name,
                'status': request.status,
                'flag_closed_change_status': request.flag_closed_change_status or None,
                'request_progress': request.request_progress,
                'display_progress': display_progress,
                'has_children': bool(request.child_ids),
                'children_count': len(request.child_ids),
                'debug_info': {
                    # Boolean flags
                    'started': request.started,
                    'waiting_done': request.waiting_done,
                    'refuse_done': request.refuse_done,
                    'closed': request.closed,
                    'flag_active': request.flag_active,
                    'flag_reject': request.flag_reject,
                    'flag_cancel': request.flag_cancel,
                    # Stage info
                    'stage_id': request.stage_id.id if request.stage_id else None,
                    'stage_name': request.stage_id.name if request.stage_id else None,
                    'stage_code': request.stage_id.code if request.stage_id else None,
                    # Which condition matched
                    'matched_condition': matched_condition,
                    # Expected vs Actual
                    'test_result': {
                        'BUG_1_flag_reject': {
                            'condition': 'status == flag_reject',
                            'is_matched': request.status == 'flag_reject',
                            'expected_progress': 100,
                            'actual_progress': display_progress,
                            'is_correct': (request.status == 'flag_reject' and display_progress == 100) or (request.status != 'flag_reject')
                        },
                        'BUG_2_refuse_done': {
                            'condition': 'status == refuse_done',
                            'is_matched': request.status == 'refuse_done',
                            'expected_progress': 0,
                            'actual_progress': display_progress,
                            'is_correct': (request.status == 'refuse_done' and display_progress == 0) or (request.status != 'refuse_done')
                        }
                    }
                }
            }
        }


    def update_kpi_info(self, data):
        if not self.exists():
            raise ValidationError('Không tồn tại bản ghi!')
        update_val = {}
        if 'request_progress' in data:
            # chỉ người thực hiện hoặc quản lý của đơn vị thực hiện mới được update
            if self.env.user != self.user_id and self.assign_department.manager_id.user_id != self.env.user:
                raise PermissionError('Bạn không có quyền cập nhật tiến độ cho công việc này!')
            update_val['request_progress'] = data['request_progress']
        if 'performance_standard' in data:
            update_val['performance_standard'] = data['performance_standard']
        if len(update_val) > 0:
            self.write(update_val)
        return self.id

    def get_performance_standard(self):
        self.ensure_one()
        performance_standard = self.performance_standard
        if self.sla_tag_id and self.sla_tag_id.tag_line_id:
            sla_rule = self.env['generic.assign.policy.rule'].search(
                [('sla_tag_id', '=', self.sla_tag_id.tag_line_id.id)], limit=1)
            if sla_rule:
                performance_standard = sla_rule.performance_standard
        return performance_standard

    def get_job_standard_data(self):
        self.ensure_one()
        employee_factor = 1
        if self.user_id and self.user_id.employee_id:
            employee_factor = self.user_id.employee_id.employee_factor
        request_performance_standard = self.get_performance_standard()
        job_standard = round((request_performance_standard * self.number_of_artifacts) / employee_factor, 2)
        actual_standard = (job_standard * self.get_display_request_progress() / 100)
        return job_standard, actual_standard

    def get_request_kpi_list(self, filter_conditions):
        # Danh sách chỉ tiêu/KPI được phân bổ theo kỳ
        domain = [('kpi_employee_id.state', '=', 'active'),
                  ('kpi_id', '!=', False)]
        department_id = filter_conditions.get('department_id', False)
        monthly_period_id = filter_conditions.get('monthly_period_id', False)
        user_id = filter_conditions.get('user_id', False)
        if department_id:
            domain.append(('kpi_employee_id.department_id', '=', department_id))
        if monthly_period_id:
            domain.append(
                ('kpi_employee_id.monthly_period_id', '=', monthly_period_id))
        if user_id:
            domain.append(('employee_id.user_id', '=', user_id))
        kpi_employee_items = self.env['kpi.assign.employee.month.item'].search(
            domain)
        data = []
        kpi_ids = []
        for item in kpi_employee_items:
            if item.kpi_id.id not in kpi_ids:
                kpi_ids.append(item.kpi_id.id)
                data.append(item.kpi_id.get_detail())
            else:
                continue
        return data
