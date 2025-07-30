# Created by trananhdung on 13/12/2022
# -*- coding: utf-8 -*-

from odoo import models
import requests
from shareplum import Office365
import json
import logging

_logger = logging.getLogger(__name__ + ' [SHAREPOINT]')


class SharepointConnector(models.AbstractModel):
    _name = 'sharepoint.connector'
    _description = 'Sharepoint Connector'

    def get_session(self, site=None, doc_library=None):
        """

        @param site:
        @param doc_library:
        @return:
        """
        config_model = self.env['ir.config_parameter']
        base_url = config_model.get_param('sharepoint.base_url')
        if site is None:
            site = config_model.get_param('sharepoint.default_site')
        if doc_library is None:
            doc_library = config_model.get_param('sharepoint.default_site_folder')
        username = config_model.get_param('sharepoint.username')
        password = config_model.get_param('sharepoint.password')
        auth_cookie = Office365(base_url, username=username, password=password).GetCookies()
        session = requests.Session()

        session.cookies = auth_cookie
        session.headers.update({'user-agent': 'python_bite/v1'})
        session.headers.update({'accept': 'application/json;odata=verbose'})
        session.headers.update({'X-RequestDigest': 'FormDigestValue'})
        session.headers.update({'Content-Type': 'application/json'})
        # url = base_url + "/sites/" + site + "/_api/web/GetFolderByServerRelativeUrl('" + doc_library + "')/Files/add(url='a.txt',overwrite=true)",
        upload_url = f'''{base_url}/sites/{site}/_api/web/GetFolderByServerRelativeUrl('{doc_library}')/Files/add(url='a.txt',overwrite=true)'''
        response = session.post(
            url=upload_url,
            data="")
        session.headers.update({'X-RequestDigest': response.headers['X-RequestDigest']})

        _logger.info("Initialed a Sharepoint session")

        return session

    def upload_file(self, site, doc_library, filename=None, filedata=None, filepath=None, session=None, **kwargs):
        """

        @param site:
        @param doc_library:
        @param filename:
        @param filedata:
        @param filepath:
        @param session:
        @return:
        """
        if session is None:
            session = self.get_sharepoint_session()
        if filedata is None:
            if filepath is None:
                return
            filedata = open(filepath, 'rb')

        _logger.info(f"Pushing file {filename} to Sharepoint...")

        upload_url = f"{self.env['ir.config_parameter'].get_param('sharepoint.base_url')}/sites/{site}/_api/web/GetFolderByServerRelativeUrl('{doc_library}')/Files/add(url='{filename}',overwrite=true)"
        response = session.post(
            url=upload_url,
            data=filedata
        )

        _logger.info(f"{filename} was pushed to sharepoint successful!")
        if response.status_code != 200:
            raise Exception(f"Programming Error! {response.text}")
        data = json.loads(response.text).get('d')
        return data

    def get_item_info_by_file(self, file_info, session=None):
        """

        @param file_info:
        @param session:
        @return:
        """
        if session is None:
            session = self.get_sharepoint_session()
        item_info_url = file_info['ListItemAllFields']['__deferred']['uri']
        response = session.post(item_info_url)
        if response.status_code != 200:
            raise Exception(f"Programming Error! {response.text}")
        data = json.loads(response.text)['d']
        return data

    def share_item(self, item_info, users, session=None):
        """

        @param item_info: dict - response from sharepoint
        @param users: res.users()
        @param session:
        @return:
        """

        if session is None:
            session = self.get_sharepoint_session()

        payload = {
            "request": {
                "createLink": True,
                "settings": {
                    "linkKind": 6,
                    "expiration": None,
                    "role": 7,
                    "restrictShareMembership": True,
                    "updatePassword": False,
                    "password": "",
                    "scope": 2
                },
                # "peoplePickerInput": str([{'Key': user.email, 'IsResolved': False} for user in users])
                "peoplePickerInput": json.dumps([{"Key": user.login, "IsResolved": "false"} for user in users])
            }
        }
        # payload = {
        #     "request": {
        #         "createLink": True,
        #         "peoplePickerInput": str([{
        #             "Key": "trananhdung171@gmail.com",
        #             "DisplayText": "trananhdung171@gmail.com",
        #             "IsResolved": True,
        #             "Description": "trananhdung171@gmail.com",
        #             "EntityType": "",
        #             "EntityData": {
        #                 "SPUserID": "trananhdung171@gmail.com",
        #                 "Email": "trananhdung171@gmail.com",
        #                 "IsBlocked": "False",
        #                 "PrincipalType": "UNVALIDATED_EMAIL_ADDRESS",
        #                 "AccountName": "trananhdung171@gmail.com",
        #                 "SIPAddress": "trananhdung171@gmail.com",
        #                 "IsBlockedOnODB": "False"
        #             },
        #             "MultipleMatches": [],
        #             "ProviderName": "",
        #             "ProviderDisplayName": ""
        #         }]),
        #         "settings": {
        #             "linkKind": 6,
        #             "expiration": None,
        #             "role": 7,
        #             "restrictShareMembership": True,
        #             "updatePassword": False,
        #             "password": "",
        #             "scope": 2
        #         },
        #     }
        # }


        share_url = f'''{item_info['__metadata']['uri']}/ShareLink'''
        response = session.post(share_url, data=json.dumps(payload))
        if response.status_code != 200:
            raise Exception(f"Programming Error! {response.text}")
        data = json.loads(response.text)['d']
        return data

    def get_uri(self, data):
        """

        @param data:
        @return:
        """
        base_url = self.env['ir.config_parameter'].get_param('sharepoint.base_url')
        return f"{base_url}{data.get('ServerRelativeUrl')}"
