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


class MasterDataKpi(models.Model):
    _name = 'master.data.kpi'

    kpi_category = fields.Char('KPI Category')
    kpi_code = fields.Char('KPI Code')
    kpi_name = fields.Char('KPI Name')
    kpi_unit = fields.Char('KPI Unit')
    kpi_valid_from = fields.Date('KPI Valid From')
    kpi_valid_to = fields.Date('KPI Valid To')
    active = fields.Boolean(default=True, index=True)

    def get_sap_master_data_kpi(self):
        result = []
        kpi_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.kpi_sap_url')
        sap_username = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_user')
        sap_password = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_pass')

        to_day = datetime.now().date().strftime('%Y-%m-%d')
        auth = HTTPBasicAuth(username=sap_username, password=sap_password)

        post_data = {
            "DataMode": "1",
            "DateFrom": "",
            "DateTo": to_day
        }
        headers = {
            'Content-type': 'application/json',
        }
        kpi_data = False
        val = {
            'name': 'Synchronize get data KPI from SAP',
            'url': kpi_sap_url,
            'res_model': 'master.data.kpi',
            'result': result,
            'create_date': datetime.now()
        }
        synchronize_log = self.env['sap.api.synchronize.log'].create(val)
        try:
            req = requests.post(kpi_sap_url, auth=auth, data=json.dumps(post_data), headers=headers)
            result = req.raise_for_status()
            kpi_data = req.json()
            if kpi_data and kpi_data.get('List'):
                for kpi in kpi_data.get('List'):
                    valid_from = False
                    valid_to = False
                    if kpi.get('ValidFrom', None) and kpi.get('ValidFrom', None) is not None:
                        valid_from = datetime.strptime(str(kpi.get('ValidFrom')), '%Y-%m-%d')
                    if kpi.get('ValidTo', None) and kpi.get('ValidTo', None) is not None:
                        valid_to = datetime.strptime(str(kpi.get('ValidTo')), '%Y-%m-%d')
                    kpi_val = {
                        'kpi_category': str(kpi.get('CategoryCode')),
                        'kpi_name': str(kpi.get('Name')),
                        'kpi_unit': str(kpi.get('UnitName')),
                        'kpi_valid_from': valid_from,
                        'kpi_valid_to': valid_to,
                        'active': kpi.get('Active'),
                    }
                    kpi_exist = self.sudo().search([('active', 'in', [False, True]), ('kpi_code', '=', str(kpi.get('Code')))])
                    if not kpi_exist:
                        kpi_val['kpi_code'] = str(kpi.get('Code'))
                        self.env['master.data.kpi'].create(kpi_val)
                    else:
                        kpi_exist.write(kpi_val)
                synchronize_log.state = 'success'
        except ValueError as e:
            _logger.info('Cannot get data KPI. Error: %s' % e)
            _logger.exception(odoo.tools.exception_to_unicode(e))
            result.append(odoo.tools.exception_to_unicode(e))
            synchronize_log.state = 'error'
            self._cr.commit()
