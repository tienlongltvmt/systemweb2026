from odoo import models, fields, api, _
from odoo.exceptions import UserError, AccessError, ValidationError, Warning


class RequestRequest(models.Model):
    _inherit = "request.request"

    def create_request_batch_job(self, vals, n):
        """

        @param vals:
        @param n:
        @return:
        """
        return self.with_context(create_request_batch=True).create([vals] * n)

    def create_request_batch(self, vals, times=1):
        """

        @param vals:
        @param times: int
        @return:
        """
        # Do not push notify when create request by batch
        if times > 1000:
            n = 1000
        else:
            n = times

        batch = int(times / 1000)
        created_ids = []
        for i in range(0, batch):
            self.with_delay().create_request_batch_job(vals, n)
        else:
            self.with_delay().create_request_batch_job(vals, (times - len(created_ids)))
        return True
