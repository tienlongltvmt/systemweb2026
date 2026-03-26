# -*- coding:utf-8 -*-
from datetime import date

from odoo import fields, models


class KPIMasterDataYearlyPeriod(models.Model):
    _name = 'kpi.masterdata.yearly.period'
    _description = 'Kỳ năm'
    _inherit = 'kpi.masterdata.period.base'
    _rec_name = 'year'

    year = fields.Integer(string='Năm', required=True)
    monthly_period_ids = fields.One2many('kpi.masterdata.monthly.period',
                                         'yearly_period_id')
    modify_deadline = fields.Date('Hạn chỉnh sửa')

    def _get_published_model_action(self):
        published_model_action = super(KPIMasterDataYearlyPeriod,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIMasterDataYearlyPeriod,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': [
                'kpi_management.res_permissions_kpi_masterdata_user',
                'kpi_management.res_permissions_kpi_masterdata_setting'],
        })
        return published_action_permissions

    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='year asc, sequence asc'):
        """
        API lấy danh sách Năm, đồng thời trả về thông tin mặc định (defaults)
        để FE điền vào popup.
        """
        keyword = filter_conditions.get('keyword', False)
        domain = []
        get_past = filter_conditions.get('get_past', True)
        if not get_past:
            current_year = date.today().year
            domain = [('year', '>=', current_year)]
        if keyword:
            domain.extend(['|', ('year', 'ilike', keyword.strip()),
                           ('description', 'ilike', keyword.strip())])
        offset = limit * (page - 1)
        periods = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)

        data = []
        for period in periods:
            period_data = period.get_detail()
            data.append(period_data)

        defaults = self._compute_default_context_data()

        return {
            'records': data,
            'total_record': total_record,
            'defaults': defaults
        }

    def _compute_default_context_data(self):
        """
        Hàm nội bộ: Tính toán các giá trị mặc định cho popup.
        Logic copy từ get_default_declaration_info cũ.
        """
        today = date.today()
        current_user = self.env.user
        employee = current_user.employee_id

        # 1. Check Manager & Report Type
        is_manager = False
        if employee and employee.department_id and employee.department_id.manager_id:
            if employee.department_id.manager_id.id == employee.id:
                is_manager = True
        default_report_type = 'unit' if is_manager else 'personal'

        # 2. Year Default (Năm hiện tại)
        year_model = self.env['kpi.masterdata.yearly.period']
        monthly_model = self.env['kpi.masterdata.monthly.period']
        report_model = self.env['kpi.masterdata.report.period']

        year_domain = [('year', '=', today.year)]
        # Lấy tất cả year của năm nay, sắp xếp ưu tiên theo sequence
        year_recs = year_model.search(year_domain, order='sequence asc, id asc')
        year_rec = year_recs[0] if year_recs else None

        # 3. Monthly Default (Tháng hiện tại)
        month_rec = None
        if year_recs:
            # Lặp qua từng năm theo thứ tự ưu tiên (sequence)
            for y_rec in year_recs:
                # Ưu tiên lấy theo ngày hiện tại
                month_domain_strict = [
                    ('yearly_period_id', '=', y_rec.id),
                    ('start_date', '<=', today),
                    ('to_date', '>=', today)
                ]
                # limit=1 kết hợp order='sequence asc' đảm bảo lấy tháng có sequence nhỏ nhất nếu trùng lặp date
                month_rec = monthly_model.search(month_domain_strict, order='sequence asc, id asc', limit=1)

                # Nếu tìm thấy tháng hợp lệ ở năm này, kết thúc tìm kiếm ngay để giữ ưu tiên
                if month_rec:
                    year_rec = y_rec  # Trỏ cờ year_rec về năm chứa tháng này
                    break

            # Fallback 1: Nếu không có cấu hình ngày tháng nào chứa ngày hôm nay, thử check theo sequence (bằng tháng hiện tại)
            if not month_rec:
                for y_rec in year_recs:
                    month_domain_fallback = [
                        ('yearly_period_id', '=', y_rec.id),
                        ('sequence', '=', today.month)
                    ]
                    month_rec = monthly_model.search(month_domain_fallback, order='sequence asc, id asc', limit=1)
                    if month_rec:
                        year_rec = y_rec
                        break

            # Fallback 2: Lấy tháng gần nhất có chứa khoảng date phía trước (bất kể năm nào trong các năm hiện tại)
            if not month_rec:
                month_domain_past = [
                    ('yearly_period_id', 'in', year_recs.ids),
                    ('to_date', '<', today)
                ]
                month_rec = monthly_model.search(month_domain_past, order='to_date desc, id desc', limit=1)
                if month_rec and month_rec.yearly_period_id:
                    year_rec = month_rec.yearly_period_id

            # Fallback 3: Lấy bừa 1 tháng tương lai hoặc bất kỳ
            if not month_rec:
                month_domain_future = [('yearly_period_id', 'in', year_recs.ids)]
                month_rec = monthly_model.search(month_domain_future, order='sequence asc, id asc', limit=1)
                if month_rec and month_rec.yearly_period_id:
                    year_rec = month_rec.yearly_period_id

        # 4. Report Period Default (Kỳ báo cáo THUỘC Kỳ kế hoạch đã chọn)
        report_model = self.env['kpi.masterdata.report.period']
        report_rec = None

        if month_rec:
            report_domain_current = [
                ('monthly_period_id', '=', month_rec.id),
                ('start_date', '<=', today),
                ('to_date', '>=', today)
            ]
            report_rec = report_model.search(report_domain_current, order='sequence asc, id asc', limit=1)

            if not report_rec:
                # Fallback: Lấy Kỳ báo cáo gần nhất trong quá khứ
                report_domain_past = [
                    ('monthly_period_id', '=', month_rec.id),
                    ('to_date', '<', today)
                ]
                report_rec = report_model.search(report_domain_past, order='to_date desc, id desc', limit=1)

            if not report_rec:
                # Fallback 2: bất kỳ kỳ báo cáo nào của tháng đó
                report_rec = report_model.search([('monthly_period_id', '=', month_rec.id)],
                                                 order='sequence asc, id asc', limit=1)

        # 5. Return Data
        return {
            "is_manager": is_manager,
            "default_report_type": default_report_type,
            "default_year": {
                "id": year_rec.id,
                "name": year_rec.year,
                "description": year_rec.description or str(year_rec.year)
            } if year_rec else None,
            "default_monthly_period": {
                "id": month_rec.id,
                "name": month_rec.description,
                "sequence": month_rec.sequence
            } if month_rec else None,
            "default_report_period": {
                "id": report_rec.id,
                "name": report_rec.description,
                "sequence": report_rec.sequence
            } if report_rec else None,
            "default_unit": {
                "id": employee.department_id.id or 0,
                "name": employee.department_id.name or '',
                "code": employee.department_id.code or ''
            } if employee and employee.department_id else None,
            "default_user": {
                "id": employee.id or 0,
                "name": employee.name or '',
                "code": employee.barcode or '',
                "avatar": employee.user_id.get_avatar_url() if employee.user_id else ''
            } if employee and employee.department_id.manager_id.id != employee.id else None
        }  # SUAP-2810

    def get_detail(self):
        data = self.get_base_data()
        data['year'] = self.year
        data['modify_deadline'] = self.modify_deadline or ''
        return data