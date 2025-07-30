# Created by trananhdung on 16/02/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.osv import expression
from . import tools


class DocumentPage(models.Model):
    _inherit = ['mail.thread']
    _name = 'document.page'
    _description = _('Document Page')
    _order = 'fully_sequence'
    _response_fields = ['name', 'sequence', 'fully_sequence', 'parent_id', 'tag_ids', 'link_ids', 'date_create']

    name = fields.Char(string=_('Title'), tracking=True, required=True)
    parent_id = fields.Many2one(comodel_name='document.page', string=_('Parent Page'))
    child_ids = fields.One2many(comodel_name='document.page', inverse_name='parent_id', string=_('Subpages'))
    sequence = fields.Integer(string=_('Sequence'))
    fully_sequence = fields.Char(string=_('Fully Sequence'), compute='_compute_fully_sequence', store=True, readonly=True)
    tag_ids = fields.Many2many(comodel_name='document.tag', relation='document_page_tag_rel',
                               column1='page_id', column2='tag_id', string=_('Hashtag'))
    author_id = fields.Many2one(comodel_name='res.users', string=_('Author'),
                                default=lambda self: self.env.user, readonly=True)
    date_create = fields.Date(string=_('Created Date'), default=lambda self: fields.Date.context_today(self))
    link_ids = fields.Many2many(comodel_name='document.external.link', string=_('Video Links'),
                                relation='document_page_external_link_rel',
                                column1='document_page_id', column2='external_link_id',
                                help=_('This video will show on the top of document page'))
    html_content = fields.Html(string=_('Content'))
    content = fields.Text(string=_('Content'), compute='_compute_content', store=True)
    publish = fields.Boolean(string=_('Published'), default=False)

    _sql_constraints = [('fully_sequence_unique', 'unique(fully_sequence)', _('You cannot set 2 document with same sequence!'))]

    def _get_published_model_action(self):
        published_model_action = super(DocumentPage, self)._get_published_model_action()
        published_model_action.extend(['get_documents',
                                       'search_content',
                                       'browse_content'
                                       ])
        return published_model_action

    @api.depends('html_content')
    def _compute_content(self):
        for r in self:
            r.content = tools.html_to_text(r.html_content or '')

    @api.depends('sequence', 'parent_id')
    def _compute_fully_sequence(self):
        for r in self:
            seq_path = r._get_parent_sequence()
            r.fully_sequence = '.'.join([f'{s:03}' for s in seq_path])

    def _get_parent_sequence(self):
        """

        @return: list of seq
        """
        sequences = []
        if self.parent_id.id:
            sequences.extend(self.parent_id._get_parent_sequence())
        sequences.append(self.sequence)
        return sequences

    @api.model
    def browse_content(self, doc_id):
        """

        @param doc_id: int
        @return:
        """
        document = self.search([('id', '=', doc_id)])
        if document:
            return document._get_content()
        else:
            return _('Page is not found')

    def _get_content(self):
        """

        @return:
        """
        self.ensure_one()
        if self.publish:
            return f"""
            <div class="document_container">
               {self.html_content}
            </div>
            """
        else:
            return _('Page is building')

    def search_content(self, keyword=None, hashtag=None):
        """

        @param keyword: string
        @param hashtag: string or list of string
        @return:
        """
        domain = [('publish', '=', True)]
        if keyword is not None:
            domain = expression.AND([domain, ['|', '|', ('content', 'ilike', keyword),
                                              ('name', 'ilike', keyword),
                                              ('tag_ids.name', 'in', [keyword])]])
        if hashtag is not None:
            if isinstance(hashtag, str):
                hashtag = [hashtag]
            domain = expression.OR([domain, [('tag_ids.name', 'in', hashtag)]])

        records = self.search(domain, order='fully_sequence')
        return self.get_documents(records, get_sub_pages=False)

    def action_toggle_publish(self):
        """
        Toggle publish page
        @return:
        """
        for r in self:
            r.publish = not r.publish

    @api.model
    def get_documents(self, parents=None, get_sub_pages=True):
        """

        @param parents:
        @param get_sub_pages:
        @return:
        """
        if parents is None:
            parents = self.search([('parent_id', '=', False), ('publish', '=', True)], order='sequence')
        result = []
        for p in parents:
            info = {
                'id': p.id,
                'title': p.name,
                'hashtags': [t.name for t in p.tag_ids],
                'video_links': [[l.name, l.link] for l in p.link_ids],
                'sequence': p.sequence,
                'fully_sequence': p.fully_sequence
            }
            if get_sub_pages:
                info.update(
                    subpages=self.get_documents(
                        p.child_ids.filtered(lambda d: d.publish).sorted(key=lambda d: d.sequence)
                    )
                )
            else:
                info.update(parent_id=self.parent_id.id and [self.parent_id.id, self.parent_id.name] or False)
            result.append(info)
        return result
