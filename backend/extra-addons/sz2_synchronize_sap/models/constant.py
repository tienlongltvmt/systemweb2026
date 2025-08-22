# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo import api, fields, models


class Constant:
    BUDGET_SAP_URL = 'http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/SystemZBudgetDoc'
    FUNDED_PROGRAM_SAP_URL = 'http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/SystemZFundedProgram'
    COMMITMENT_SAP_URL = 'http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/SystemZCommitmentItems'
    FUNDCENTER_SAP_URL = 'http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/SystemZFundCenter'
    CREATE_FUNDED_SAP_URL = 'http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/SystemZFundedProgram'
    HTTP_PROXY = "http://0.0.0.0:50100"
    HTTPS_PROXY = "https://0.0.0.0:50100"
    EMPLOYEE_SAP_URL = "http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/HCMEmployee"
    DEPARTMENT_SAP_URL = "http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/HCMDepartment"
    POSITION_SAP_URL = "http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/HCMPosition"
    PROXY_USER = "PIAPPLPO"
    PROXY_PASS = ""
    SAP_HCM_HTTP_PROXY = "http://0.0.0.0:50100"
    SAP_HCM_HTTPS_PROXY = "https://0.0.0.0:50100"
    KPI_SAP_URL = "http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/SystemZKPI"
