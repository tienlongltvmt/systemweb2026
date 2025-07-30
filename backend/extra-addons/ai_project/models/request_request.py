from odoo import models, fields, api, _


class RequestRequest(models.Model):
    _inherit = "request.request"

    milestone_id = fields.Many2one('project.milestone')

    def get_request_info(self, request_id, user, type_api):
        """
        @param request_id: int
        @param user:
        @param type_api:
        @return:
        """
        result = super(RequestRequest, self).get_request_info(request_id, user, type_api)

        if 'info_request' in result:
            domain = [('id', '=', request_id)]
            request = self.search(domain)

            milestone = {
                'id': request.milestone_id.id if request.milestone_id else False,
                'name': request.milestone_id.name if request.milestone_id else False
            }

            project = {
                'id': request.project_management_id.id if request.project_management_id else False,
                'name': request.project_management_id.name if request.project_management_id else False
            }

            result['info_request'].update(
                project_id=project,
                milestone_id=milestone
            )

        return result

    def _prepare_request_vals_from_api(self, api_vals, author_department):
        result = super(RequestRequest, self)._prepare_request_vals_from_api(api_vals, author_department)

        result['milestone_id'] = api_vals.get('milestone_id', False)
        if result.get('project_management_id', False) and not result.get('assign_department', False):
            result.update(assign_department=self.env.user.current_department_id.id)

        return result

    def _prepare_subrequest_vals(self, tag):
        res = super(RequestRequest, self)._prepare_subrequest_vals(tag)

        res['project_management_id'] = self.project_management_id.id
        res['milestone_id'] = self.milestone_id.id

        return res
