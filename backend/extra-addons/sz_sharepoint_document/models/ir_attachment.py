# Created by trananhdung on 13/12/2022
# -*- coding: utf-8 -*-

from odoo import models, fields
import datetime


class IrAttachment(models.Model):
    _inherit = 'ir.attachment'

    def _get_published_model_action(self):
        """

        @return:
        """
        actions = super()._get_published_model_action()
        actions.extend([
            'get_sharepoint_preview_url'
        ])
        return actions

    def get_sharepoint_preview_url(self):
        """

        @return:
        """
        self.ensure_one()
        sharepoint_connector = self.env['sharepoint.connector']
        config_model = self.env['ir.config_parameter']
        session = sharepoint_connector.get_session()
        sharepoint_site = config_model.get_param('sharepoint.preview_document_site')
        doc_library = config_model.get_param('sharepoint.preview_document_folder')
        filename = f'{self.env.user.id}_{fields.Datetime.now().strftime("%Y%m%d%H%M%S")}_{self.name}'
        file_info = sharepoint_connector.upload_file(
            site=sharepoint_site, doc_library=doc_library, filename=filename, filedata=self.raw, session=session
        )
        item_info = sharepoint_connector.get_item_info_by_file(file_info, session=session)
        shared_info = sharepoint_connector.share_item(item_info, self.env.user, session=session)
        return shared_info['ShareLink']['sharingLinkInfo']['Url']
