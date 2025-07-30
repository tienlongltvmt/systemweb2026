# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class NotificationService(models.AbstractModel):
    _inherit = 'systemz.notification.service'

    def _format_data(self, mongo_doc) -> dict:
        """

        @param noti_mongo:
        @return:
        """
        item = super(NotificationService, self)._format_data(mongo_doc)
        res_id = mongo_doc.get('res_id') or -1
        model = mongo_doc.get('model') or ''
        if model == 'project.management':
            item.update(link=self.env[model].browse(res_id).get_project_detail_url(base_url=True))
        if model == 'send.mail.noti.project.wizard':
            item.update(link=self.env[model].browse(res_id).get_project_list_url(base_url=True))

        return item
