from odoo import models, fields, _, api
from odoo.exceptions import ValidationError


class RequestArtifactCounterUnit(models.Model):
    _name = "request.artifact.counter.unit"
    _description = "Đơn vị tính"

    code = fields.Char(string=_("Mã"), required=True)
    name = fields.Char(string=_("Tên"), required=True)
    valid_from = fields.Date('Hiệu lực từ')
    valid_to = fields.Date('Hiệu lực đến')
    active = fields.Boolean(string="Hiệu lực", default=True)

    def _get_published_model_action(self):
        published_model_action = super(RequestArtifactCounterUnit,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestArtifactCounterUnit,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': ['ai_masterdata.res_permissions_request_artifact_counter_unit_user'],

        })
        return published_action_permissions

    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        keyword = filter_conditions.get('keyword', False)
        active = filter_conditions.get('active', None)
        if active is not None:
            domain = [('active', '=', active)]
        else:
            domain = [('active', 'in', [True, False])]
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()),
                           ('code', 'ilike', keyword.strip())])

        offset = limit * (page - 1)
        experience_job_list = self.search(domain, offset=offset, limit=limit,
                                          order=sort)
        total_record = self.search_count(domain)
        data = []
        for experience in experience_job_list:
            data.append(experience.get_detail())
        return {
            'records': data,
            'total_record': total_record,
        }

    def get_detail(self):
        return {
            'id': self.id,
            'code': self.code or '',
            'name': self.name or '',
            'valid_from': self.valid_from or '',
            'valid_to': self.valid_to or '',
            'active': self.active,
        }
