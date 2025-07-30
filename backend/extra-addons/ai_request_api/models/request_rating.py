from odoo.osv import expression
from odoo.exceptions import ValidationError, MissingError, UserError
import pytz
import base64
from odoo import fields, models, api, _


class RequestRequest(models.Model):
    _inherit = "request.request"

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'get_data_for_waiting_rate_detail_api',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_data_for_waiting_rate_detail_api': ['sz2_servicedesk_customize.res_permissions_request_rating'],
        })
        return published_action_permissions

    def check_detail_request_rating_security(self, raise_exception=True):
        self.ensure_one()

        domain = self.get_waiting_rate_domain(filter_conditions={})
        domain = self.add_waiting_rating_domain(domain)

        domain = expression.AND([
            domain,
            [('id', '=', self.id)]
        ])

        check_result = self.search(domain, count=True)

        if not check_result:
            raise UserError('Không tìm thấy chi tiết công việc!')

    def get_data_for_waiting_rate_detail_api(self, org_level=4, view_type='web'):
        self.ensure_one()
        rec = self
        rec.check_detail_request_rating_security()

        children, additional_request = self._build_subtasks_group_info(rec, org_level)

        data = rec.get_request_detail_data(get_children=True)
        data.update(children=children, additional_request=additional_request)

        res = {
            'DATA': data,
            'VIEW': rec.get_views(view_type=view_type),
        }
        res['VIEW']['buttons'] = self.get_rating_buttons()
        return res
