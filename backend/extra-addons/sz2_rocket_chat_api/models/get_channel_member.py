import logging
import json

from rocketchat.calls.base import RocketChatBase

logger = logging.getLogger(__name__)


class GetChannelMemberInfo(RocketChatBase):
    endpoint = '/api/v1/groups.members'

    def build_endpoint(self, **kwargs):
        return '{endpoint}?roomId={room_id}'.format(
            endpoint=self.endpoint,
            room_id=kwargs.get('room_id')
        )

    def post_response(self, result):
        return result

class GetUserListWithMail(RocketChatBase):
    endpoint = '/api/v1/users.list'

    def build_endpoint(self, **kwargs):
        return '{endpoint}'.format(
            endpoint=self.endpoint
        ) + '?query={"emails.address": {"$in":' + '{list_email}'.format(list_email=json.dumps(kwargs.get('list_email'))) + '}}'

    def post_response(self, result):
        return result