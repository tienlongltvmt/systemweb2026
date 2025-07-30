from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
from datetime import datetime


class BasProjectManagement(models.Model):
    _inherit = "bas.project.management"

    # phunm rào vì ko thấy chỗ nào dùng mà đang bị check lỗi idor
    # # Thống kê công việc theo dự án
    # def statistical_request_of_project(self, user, project_id):
    #     if user:
    #         if not user.has_group('generic_request.group_request_user'):
    #             return {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Bạn không có quyền thực hiện hành động này!',
    #             }
    #     project_id = self.sudo().search([('id', '=', project_id)])
    #     not_done = self.env['request.request'].search([('closed', '=', False), ('user_id', '=', user.id)], order='id desc')
    #     done = self.env['request.request'].search([('closed', '=', True), ('user_id', '=', user.id)], order='id desc')
    #     over_due = self.env['request.request'].search([('deadline_date', '<', datetime.now()), ('flag_cancel', '=', False), ('closed', '=', False), ('user_id', '=', user.id)],
    #                                                   order='id desc')
    #     enough_due = self.env['request.request'].search([('deadline_date', '>=', datetime.now()), ('flag_cancel', '=', False), ('closed', '=', True), ('user_id', '=', user.id)],
    #                                                     order='id desc')
    #     total_request = self.env['request.request'].search([('user_id', '=', user.id)], order='id desc')
    #     total_rate_attitude = 0
    #     total_rate_quality = 0
    #     for rq in total_request:
    #         total_rate_attitude += rq.personal_attitude
    #         total_rate_quality += rq.quality_of_work
    #     average_attitude_rate = round(total_rate_attitude / len(total_request), 1)
    #     average_quality_rate = round(total_rate_quality / len(total_request), 1)
    #     return_data = {
    #         'count_rq_not_done': len(not_done),
    #         'count_rq_done': len(done),
    #         'count_rq_enough_due': len(enough_due),
    #         'count_rq_over_due': len(over_due),
    #         'average_attitude_rate': average_attitude_rate,
    #         'average_quality_rate': average_quality_rate,
    #     }
    #     return return_data
