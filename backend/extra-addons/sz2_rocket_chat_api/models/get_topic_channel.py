import logging
import json

from rocketchat.calls.base import PostMixin, RocketChatBase

logger = logging.getLogger(__name__)


class GetTopicChannel(RocketChatBase):
    endpoint = '/api/v1/groups.listQuery'

    def build_endpoint(self, **kwargs):
        return '{endpoint}'.format(
            endpoint=self.endpoint,
        ) + '?query={"topic":{ "$regex": "%s" }}' % (kwargs.get('request_id')) + '&sort={"_updatedAt": -1}'

    def post_response(self, result):
        rooms = []

        try:
            _rooms = result.get('groups')

            for room in _rooms:
                room_dict = {}
                room_dict['name'] = room.get('name')
                room_dict['id'] = room.get('_id')
                rooms.append(room_dict)

        except Exception as e:
            logger.error('Exception in fetching public rooms {e}'.format(
                e=e
            ), exc_info=True)

        return rooms

class InviteToChannel(PostMixin, RocketChatBase):
    endpoint = '/api/v1/groups.invite'

    def build_endpoint(self, **kwargs):
        return self.endpoint

    def build_payload(self, **kwargs):
        return json.dumps({
            'roomId': kwargs.get('room_id'),
            'userIds': kwargs.get('user_ids', []),
        })

    def post_response(self, result):
        return result