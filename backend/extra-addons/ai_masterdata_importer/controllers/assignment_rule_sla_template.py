from odoo import http, _
from odoo.http import request, content_disposition
from . import common
import json
import traceback
import logging

_logger = logging.getLogger(__name__)


class AssignmentRuleCodeTemplate(http.Controller):

    @http.route('/api/v2/get_assignment_rule_sla_import_template', auth='public', type='json', save_session=False, methods=["POST"])
    def get_assignment_rule_sla_template(self):
        env, error = common.authenticate_user(request)
        importing_wizard = request.env['assignment.rule.sla.import.template']
        if error:
            return error

        if not importing_wizard._check_action_permission('import_data_from_file'):
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : MASTER_DATA_MANAGE_ASSIGNMENT_RULE',
                'STATUS_CODE': '04'
            }
        try:
            wizard = importing_wizard.create({})

            file_id = wizard.get_template_file()

            return {
                'file_id': file_id,
            }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
