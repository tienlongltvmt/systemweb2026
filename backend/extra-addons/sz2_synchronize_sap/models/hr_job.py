from odoo import fields, models, api, _
from odoo.exceptions import ValidationError, UserError
from datetime import datetime
import pytz


# _logger = logging.getLogger(__name__)


class HrJob(models.Model):
    _inherit = "hr.job"

    _sql_constraints = [
        ('name_company_uniq', 'check(1=1)',
         'The name of the job position must be unique per department in company!'),
    ]

    @api.constrains('code', 'company_id', 'department_id')
    def _check_unique_code(self):
        for job in self:
            if not job.code:
                continue
                
            domain = [
                ('code', '=', job.code),
                ('department_id', '=', job.department_id.id),
                ('company_id', '=', job.company_id.id),
            ]
            duplicate_jobs = self.with_context(active_test=False).search(domain)
            if len(duplicate_jobs) > 1:
                raise ValidationError(_("The code of the job position must be unique per department in company!"))
    
    def action_update_from_sap(self, record):
        department_obj = self.env['hr.department']
        job_obj = self.env['hr.job']

        position_code = record.get('PositionCode', False)
        if not position_code:
            return False

        job_domain = [
            ('code', '=', position_code)
        ]
        job_id = job_obj.with_context(active_test=False).search(job_domain, limit=1) or False

        department_code = record.get('DepartmentID', False)
        department_id = department_obj.with_context(active_test=False).search([('code', '=', department_code)], limit=1).id or False
        if not department_id:
            raise UserError(_('Department "{}" not found!').format(department_code))
        active = self.__get_active(record)

        val = {
            'name': record.get('PositionName', ''),
            'code': record.get('PositionCode', ''),
            'department_id': department_id,
            'active': active
        }

        if job_id:
            job_id.write(val)
        else:
            job_id = job_obj.create(val)
        return job_id

    def __get_active(self, record):
        local = pytz.timezone('Asia/Ho_Chi_Minh')
        local_date = pytz.utc.localize(datetime.now()).astimezone(local)
        now_integer = int(local_date.strftime('%Y%m%d'))
        valid_to = record.get('ValidTo', False)
        valid_from = record.get('ValidFrom', False)
        if valid_from and now_integer < valid_from:
            return False
        elif valid_to and now_integer > valid_to:
            return False
        else:
            return True

