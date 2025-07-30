from .get_channel_member import GetChannelMemberInfo
from .get_channel_member import GetUserListWithMail
from .get_topic_channel import GetTopicChannel
from .get_topic_channel import InviteToChannel
from rocketchat.api import RocketChatAPI

class InheritRocketChatAPI(RocketChatAPI):

    def get_channel_member(self, room_id, **kwargs):
        """
        get member info in channel
        """
        return GetChannelMemberInfo(settings=self.settings, **kwargs).call(
            room_id=room_id,
            **kwargs
        )

    def get_users_info_with_mail(self, list_email, **kwargs):
        """
        get member info in channel
        """
        return GetUserListWithMail(settings=self.settings, **kwargs).call(
            list_email=list_email,
            **kwargs
        )

    def get_topic_channel(self, request_id, **kwargs):
        return GetTopicChannel(settings=self.settings, **kwargs).call(
            request_id=request_id,
            **kwargs
        )

    def invite_to_channel(self, room_id, user_ids, **kwargs):
        """
        invite users to channel
        """
        return InviteToChannel(settings=self.settings, **kwargs).call(room_id=room_id, user_ids=user_ids, **kwargs)
