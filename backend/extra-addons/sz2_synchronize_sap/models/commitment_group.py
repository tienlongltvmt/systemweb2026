# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
import requests
from requests.auth import HTTPBasicAuth
from datetime import datetime
import json
import logging
import odoo

_logger = logging.getLogger(__name__)


class CommitmentGroup(models.Model):
    _inherit = 'commitment.group'

    def get_sap_commitment_item(self):
        result = []
        to_day = datetime.now().date().strftime('%Y-%m-%d')
        user_name = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_user')
        password = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_pass')
        auth = HTTPBasicAuth(username=user_name,
                             password=password)

        # http_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.http_proxy')
        # https_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.https_proxy')
        # proxyDict = {
        #     "http": http_proxy,
        #     "https": https_proxy,
        # }
        post_data = {
            "FMArea": "SGRO",
        }
        commitment_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.commitment_sap_url')
        headers = {
            'Content-type': 'application/json',
        }
        commitment_data = False
        val = {
            'name': 'Synchronize get data commiment from SAP',
            'url': commitment_sap_url,
            'res_model': 'commitment.group',
            'result': result,
            'create_date': datetime.now()
        }
        synchronize_log = self.env['sap.api.synchronize.log'].create(val)
        try:
            # req = requests.post(commitment_sap_url, auth=auth, data=json.dumps(post_data), headers=headers, proxies=proxyDict)
            req = requests.post(commitment_sap_url, auth=auth, data=json.dumps(post_data), headers=headers)
            result = req.raise_for_status()
            commitment_data = req.json()
            if commitment_data and commitment_data.get('List'):
                for commitment in commitment_data.get('List'):
                    systemz_commitment_exist = self.sudo().search([('code', '=', str(commitment.get('CommitmentItem')))])
                    if not systemz_commitment_exist:
                        commitment_val = {
                            'code': str(commitment.get('CommitmentItem')) or '',
                            'name': str(commitment.get('LongName')) or '',
                            'fm_area': str(commitment.get('FMArea')) or ''
                        }
                        commitment_group = self.env['commitment.group'].create(commitment_val)
                    else:
                        systemz_commitment_exist.write(
                            {'code': str(commitment.get('CommitmentItem')) or '', 'name': str(commitment.get('LongName')) or '', 'fm_area': str(commitment.get('FMArea')) or ''})
                synchronize_log.state = 'success'
        except Exception as e:
            _logger.info('Cannot get data commitment. Error: %s' % e)
            _logger.exception(odoo.tools.exception_to_unicode(e))
            result.append(odoo.tools.exception_to_unicode(e))
            synchronize_log.state = 'error'
            self._cr.commit()

