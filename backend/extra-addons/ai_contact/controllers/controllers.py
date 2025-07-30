# -*- coding: utf-8 -*-
# from odoo import http


# class AiContact(http.Controller):
#     @http.route('/ai_contact/ai_contact/', auth='public')
#     def index(self, **kw):
#         return "Hello, world"

#     @http.route('/ai_contact/ai_contact/objects/', auth='public')
#     def list(self, **kw):
#         return http.request.render('ai_contact.listing', {
#             'root': '/ai_contact/ai_contact',
#             'objects': http.request.env['ai_contact.ai_contact'].search([]),
#         })

#     @http.route('/ai_contact/ai_contact/objects/<model("ai_contact.ai_contact"):obj>/', auth='public')
#     def object(self, obj, **kw):
#         return http.request.render('ai_contact.object', {
#             'object': obj
#         })
