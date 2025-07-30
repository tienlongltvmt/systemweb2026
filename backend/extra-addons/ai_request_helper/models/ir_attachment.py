# Created by trananhdung on 17/02/2022
# -*- coding: utf-8 -*-

from werkzeug.urls import url_quote
from odoo import models, fields, api, _
from odoo.addons.web_editor.models.ir_attachment import SUPPORTED_IMAGE_MIMETYPES


class IrAttachment(models.Model):
    _inherit = 'ir.attachment'

    image_src = fields.Char(compute='_compute_image_src')

    @api.depends('mimetype', 'url', 'name')
    def _compute_image_src(self):
        for attachment in self:
            # Only add a src for supported images
            if attachment.mimetype not in SUPPORTED_IMAGE_MIMETYPES:
                attachment.image_src = False
                continue

            if attachment.type == 'url':
                attachment.image_src = attachment.url
            elif attachment.checksum:
                # Adding unique in URLs for cache-control

                unique = attachment.checksum[:8]
                if attachment.url:
                    # For attachments-by-url, unique is used as a cachebuster. They
                    # currently do not leverage max-age headers.
                    attachment.image_src = '%s?unique=%s' % (attachment.url, unique)
                else:
                    name = url_quote(attachment.name)
                    attachment.image_src = '/web/image/%s-%s/%s' % (attachment.id, unique, name)
            else:
                attachment.image_src = ''
