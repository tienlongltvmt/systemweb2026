import os

import base64
import requests

from azure.storage.blob import BlobServiceClient
from azure.storage.blob import ContentSettings

from odoo import models
from odoo.exceptions import ValidationError
from odoo.tools import DEFAULT_SERVER_DATETIME_FORMAT
from odoo.tools.mimetypes import guess_mimetype
import logging
import time
from PIL import Image
from io import BytesIO


_logger = logging.getLogger(__name__ + ' [AZURE BLOB]')

DEFAULT_IMAGE_WIDTH = 1920


def convert_human_readable_size(size, decimal_places=2):
    """
    Convert file size in bytes to human-readable text
    :param size:
    :param decimal_places:
    :return:
    """
    for unit in ['Bytes', 'KB', 'MB', 'GB', 'TB']:
        if size < 1024.0:
            break
        size /= 1024.0
    return f"{round(size, decimal_places)} {unit}"


def resize_image(base64_string, mime_type=None, height=None, width=None, scale=None, quality=None, max_width=None):
    # Decode the base64 string
    img_data = base64.b64decode(base64_string)
    if mime_type is None:
        mime_type = guess_mimetype(img_data)

    # Create a PIL Image object
    img = Image.open(BytesIO(img_data))

    # Get the current size of the image
    old_width, old_height = img.size

    # Calculate the new size based on the provided parameters
    if height and width:
        new_size = (width, height)
    elif height:
        new_size = (old_width * height // old_height, height)
    elif width:
        new_size = (width, old_height * width // old_width)
    elif scale:
        new_size = (int(old_width * scale), int(old_height * scale))
    else:
        if not max_width:
            max_width = DEFAULT_IMAGE_WIDTH
        scale = min(max_width / old_width, 1)
        new_size = (int(old_width * scale), int(old_height * scale))

    # Resize the image
    img_resized = img.resize(new_size)

    # Save the resized image to a BytesIO object
    output = BytesIO()
    out_format = mime_type.split('/')[-1].upper()
    options = {}
    if out_format in ('JPG', 'JPEG'):
        options.update(quality=quality or 85)
    img_resized.save(output, format=out_format, **options)

    # Get the base64 string of the resized image
    resized_base64_string = base64.b64encode(output.getvalue())

    return resized_base64_string


class AzureBlobFileUploader(models.AbstractModel):
    _name = 'azure.blob.file'
    _description = 'Azure Blob File'

    def _get_published_model_action(self):
        published_actions = super(AzureBlobFileUploader, self)._get_published_model_action()
        published_actions.extend([
            'get_files',
            'delete_files'
        ])
        return published_actions

    def upload_base64_image(self, content_base64, file_name, mine_type=None):
        if isinstance(content_base64, str):
            content_base64 = content_base64.encode()

        max_width = int(self.env['ir.config_parameter'].get_param('cdn_insider_news.max_img_width', str(DEFAULT_IMAGE_WIDTH)))

        # resize image & compress to jpg format with quality 85%
        _logger.info('Resizing %s' % file_name)
        content_base64 = resize_image(content_base64, max_width=max_width)
        _logger.info('Resized')

        blob_service_client = BlobServiceClient.from_connection_string(self.__get_connection_string())

        # create container if not exists
        # if not ContainerClient.from_connection_string(self.__get_connection_string(), self.__get_image_container()).exists():
        #     blob_service_client.create_container(self.__get_image_container())
        blob_client = blob_service_client.get_blob_client(container=self.__get_image_container(),
                                                          blob=file_name)
        # Create blob on storage
        # Overwrite if it already exists!
        if mine_type is None:
            mine_type = guess_mimetype(base64.b64decode(content_base64))
        image_content_setting = ContentSettings(content_type=mine_type)
        print(f"uploading file - {file_name}")

        upload_content = base64.decodebytes(content_base64)
        result = blob_client.upload_blob(upload_content, overwrite=True, content_settings=image_content_setting)

        print(result)
        return self.get_base_url() + '/' + file_name

    def get_base_url(self):
        return '%s/%s' % (self.__get_cdn_url(), self.__get_image_container())

    def __get_connection_string(self):
        return self.env['ir.config_parameter'].sudo().get_param('cdn_insider_news.connection_string')

    def __get_image_container(self):
        return self.env['ir.config_parameter'].sudo().get_param('cdn_insider_news.container')

    def __get_cdn_url(self):
        return self.env['ir.config_parameter'].sudo().get_param('cdn_insider_news.url')

    def compress_image_from_cdn(self, image_url):
        """

        @return:
        """
        response = requests.get(image_url)
        filename = image_url.split('/')[-1]
        names = filename.split('.')
        names.insert(1, 'resized')
        filename = '.'.join(names)
        img = Image.open(BytesIO(response.content))
        max_width = int(
            self.env['ir.config_parameter'].get_param('cdn_insider_news.max_img_width', str(DEFAULT_IMAGE_WIDTH)))
        if img.size[0] > max_width:
            _logger.info('Image %s to large, need to resize' % image_url)
            new_url = self.upload_base64_image(base64.b64encode(response.content), file_name=filename)
            return new_url
        else:
            return False

    def get_files(self, keyword=None, limit=20, page=1):
        """

        @return:
        """

        base_url = self.get_base_url()
        blob_container_str = self.__get_image_container()
        blob_service_client = BlobServiceClient.from_connection_string(self.__get_connection_string())
        blob_container = blob_service_client.get_container_client(blob_container_str)
        blob_files = blob_container.list_blobs()

        records = []
        total_records = 0
        for f in blob_files:
            path = os.path.dirname(f.get('name', ''))
            file_name = os.path.basename((f.get('name', '')))
            if path.startswith(str(self.env.user.id)) and (not keyword or keyword in file_name):
                records.append({
                    'name': file_name,
                    'directory': path,
                    'fullname': f.get('name', '').replace(str(self.env.user.id) + '/', ''),
                    'url': os.path.join(base_url, f.get('name', 'N/A')),
                    'content_type': f.get('content_settings', {}).get('content_type'),
                    'creation_time': f.get('creation_time') and f.get('creation_time').strftime(DEFAULT_SERVER_DATETIME_FORMAT) or 'N/A',
                    'last_modified': f.get('last_modified') and f.get('last_modified').strftime(DEFAULT_SERVER_DATETIME_FORMAT) or 'N/A',
                    'size': convert_human_readable_size(f.get('size', 0))
                })
                total_records += 1

        return {
            'records': records[limit * (page - 1):limit * page],
            'total_records': total_records
        }

    def upload_files(self, files):
        """

        @param files:
        @return:
        """

        base_blob_url = self.get_base_url()
        blob_service_client = BlobServiceClient.from_connection_string(self.__get_connection_string())
        result = []
        for f in files:
            # data = base64.encodebytes(f.read())
            data = f.read()
            filename = os.path.join(str(self.env.uid), str(round(time.time() * 1000)), f.filename)

            blob_client = blob_service_client.get_blob_client(container=self.__get_image_container(),
                                                              blob=filename)
            content_type = f.content_type
            if content_type not in ('image/jpeg', 'image/png', 'image/gif',
                                    # 'image/svg', 'image/svg+xml',
                                    'image/x-icon', 'image/webp'):
                raise ValidationError('Định dạng file không được hỗ trợ. '
                                      'Danh sách định dạng hỗ trợ: JPEG, PNG, ICON, GIF, SVG, WEBP')
            # Create blob on storage
            # Overwrite if it already exists!
            image_content_setting = ContentSettings(content_type=content_type)
            _logger.info(f'File {f.filename} is uploaded successful')
            resp = blob_client.upload_blob(data, overwrite=True, content_settings=image_content_setting)
            result.append({
                'file': f.filename,
                'url': os.path.join(base_blob_url, filename)
            })
        return result

    def delete_files(self, file_names=None):
        """

        @param file_names: string or list of string
        @return:
        """
        if not isinstance(file_names, list):
            file_names = [file_names]
        blob_container_str = self.__get_image_container()
        blob_service_client = BlobServiceClient.from_connection_string(self.__get_connection_string())
        blob_container = blob_service_client.get_container_client(blob_container_str)
        blob_files = blob_container.list_blobs()

        deleted_files = []

        for blob in blob_files:
            path = os.path.dirname(blob.get('name', ''))
            fullname = blob.get('name', '').replace(str(self.env.user.id) + '/', '')
            if path == str(self.env.user.id) and fullname in file_names:
                blob_container.delete_blob(blob)
                _logger.info(f'Blob file {fullname} was deleted!')
                deleted_files.append(fullname)

        return deleted_files
