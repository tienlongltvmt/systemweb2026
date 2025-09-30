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


class FundCenter(models.Model):
    _inherit = 'fund.center'

    def get_sap_fundcenter(self):
        result = []
        to_day = datetime.now().date().strftime('%Y-%m-%d')
        user_name = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_user')
        password = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_pass')
        auth = HTTPBasicAuth(username=user_name,
                             password=password)

        # http_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.http_proxy')
        # https_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.https_proxy')
        #
        # proxyDict = {
        #     "http": http_proxy,
        #     "https": https_proxy,
        # }
        post_data = {
            "DataMode": "1",
            "DateFrom": "",
            "DateTo": to_day
        }
        fundcenter_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.fundcenter_sap_url')
        headers = {
            'Content-type': 'application/json',
        }
        fundcenter_data = False
        val = {
            'name': 'Synchronize get data fundcenter from SAP',
            'url': fundcenter_sap_url,
            'res_model': 'fund.center',
            'result': result,
            'create_date': datetime.now()
        }
        synchronize_log = self.env['sap.api.synchronize.log'].create(val)
        try:
            # req = requests.post(fundcenter_sap_url, auth=auth, data=json.dumps(post_data), headers=headers, proxies=proxyDict)
            req = requests.post(fundcenter_sap_url, auth=auth, data=json.dumps(post_data), headers=headers)
            result = req.raise_for_status()
            fundcenter_data = req.json()
            if fundcenter_data and fundcenter_data.get('List'):
                for fund in fundcenter_data.get('List'):
                    systemz_fund_exist = self.sudo().search([('code', '=', str(fund.get('FundCenter')))])
                    if not systemz_fund_exist:
                        fund_val = {
                            'code': str(fund.get('FundCenter')) or '',
                            'name': str(fund.get('LongName')) or '',
                            'fm_area': str(fund.get('FMArea')) or ''
                        }
                        fundcenter = self.env['fund.center'].create(fund_val)
                    else:
                        systemz_fund_exist.write({'code': str(fund.get('FundCenter')) or '', 'name': str(fund.get('LongName')) or '', 'fm_area': str(fund.get('FMArea')) or ''})
                synchronize_log.state = 'success'
        except ValueError as e:
            _logger.info('Cannot get data funcenter. Error: %s' % e)
            _logger.exception(odoo.tools.exception_to_unicode(e))
            result.append(odoo.tools.exception_to_unicode(e))
            synchronize_log.state = 'error'
            self._cr.commit()
