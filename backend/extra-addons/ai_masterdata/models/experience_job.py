from odoo import models, fields, _, api
from odoo.exceptions import ValidationError


class ExperienceJob(models.Model):
    _name = "experience.job"
    _description = "Khung năng lực theo vị trí"

    experience_definition_id = fields.Many2one('experience.definition',
                                               string="Năng lực chuyên môn",
                                               required=True)
    department_id = fields.Many2one('hr.department', string="Đơn vị")
    job_id = fields.Many2one('hr.job', string="Vị trí")
    # job_title = fields.Char(string="Chức danh")
    hr_position_id = fields.Many2one('hr.position', 'Chức danh')
    require_level = fields.Integer('Cấp bậc YC')
    valid_from = fields.Date('Hiệu lực từ')
    valid_to = fields.Date('Hiệu lực đến')
    active = fields.Boolean(string="Hiệu lực", default=True)

    def _get_published_model_action(self):
        published_model_action = super(ExperienceJob,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(ExperienceJob,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': ['ai_masterdata.res_permissions_experience_job_user'],

        })
        return published_action_permissions

    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        keyword = filter_conditions.get('keyword', False)
        department_id = filter_conditions.get('department_id', False)
        type_id = filter_conditions.get('type_id', False)
        job_id = filter_conditions.get('job_id', False)
        experience_type_id = filter_conditions.get('experience_type_id', False)
        active = filter_conditions.get('active', None)
        if active is not None:
            domain = [('active', '=', active)]
        else:
            domain = [('active', 'in', [True, False])]
        if department_id:
            domain.extend([('department_id', '=', department_id)])
        if job_id:
            domain.extend([('job_id', '=', job_id)])
        if type_id:
            domain.extend([('experience_definition_id.type_id', '=', type_id)])
        if experience_type_id:
            domain.extend([('experience_definition_id.experience_type_id', '=',
                            experience_type_id)])
        if keyword:
            domain.extend(['|', ('hr_position_id.name', 'ilike', keyword.strip()),
                           ('experience_definition_id.experience_type_id',
                            'ilike', keyword.strip())])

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
            'department_id': {
                'id': self.department_id.id or 0,
                'name': self.department_id.name or '',
                'code': self.department_id.code or '',
            },
            'job_id': {
                'id': self.job_id.id or 0,
                'name': self.job_id.name or '',
                'code': self.job_id.code or '',
            },
            'hr_position_id': {
                'id': self.hr_position_id.id or 0,
                'name': self.hr_position_id.name or '',
            },
            'experience_type_id': {
                'id': self.experience_definition_id.experience_type_id.id or 0,
                'name': self.experience_definition_id.experience_type_id.name or '',
                'code': self.experience_definition_id.experience_type_id.code or '',
            },
            'type_id': {
                'id': self.experience_definition_id.type_id.id or 0,
                'name': self.experience_definition_id.type_id.name or '',
                'code': self.experience_definition_id.type_id.code or '',
            },
            'experience_definition_id': {
                'id': self.experience_definition_id.id or 0,
                'name': self.experience_definition_id.name or '',
                'code': self.experience_definition_id.code or '',
            },
            'require_level': self.require_level,
            'valid_from': self.valid_from or '',
            'valid_to': self.valid_to or '',
            'active': self.active,
        }
