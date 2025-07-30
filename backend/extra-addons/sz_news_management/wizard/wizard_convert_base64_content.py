# Created by trananhdung on 31/12/2021
# -*- coding: utf-8 -*-

import logging

from odoo import models, _

_logger = logging.getLogger(__name__ + ' [CONVERT BASE64 IMAGES]')


class WizardConvertBase64Content(models.TransientModel):
    _name = 'wizard.convert.base64.content'
    _description = _('Convert all base 64 content to CDN url')

    def action_convert(self):
        _logger.info('Start to convert images with base64 data to image url on Azure Blob')
        insider_news_may_has_base64 = self.env['insider.news'].search([('content', 'like', 'base64,')])
        i = 0
        for insider_new in insider_news_may_has_base64:
            content = insider_new.content
            new_content = insider_new._get_new_content(content)
            if content != new_content:
                _logger.info('convert base64 content for insider_news id [%s]' % insider_new.id)
                insider_new.write({'content': new_content})
                i += 1
        _logger.info('Convert base64 success for %s records' % str(i))

        _logger.info('Start to upload binary avatar to Azure Blob')
        insider_news_without_avatar_url = self.env['insider.news'].search([('avatar_url', '=', False)])
        for news in insider_news_without_avatar_url:
            news.write({'avatar_url': news._upload_azure_blob(news.avatar)})
        _logger.info('Success to upload %s avatar image(s) to Azure Blob' % len(insider_news_without_avatar_url))

        _logger.info('Start to upload binary Banner  to Azure Blob')
        news_categories_without_banner_url = self.env['kind.of.news'].search([('banner_url', '=', False)])
        for category in news_categories_without_banner_url:
            category.write({'banner_url': self.env['insider.news']._upload_azure_blob(category.banner)})
        _logger.info('Success to upload %s banner image(s) to Azure Blob' % len(news_categories_without_banner_url))
