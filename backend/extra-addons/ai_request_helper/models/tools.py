# Created by trananhdung on 16/02/2022
# -*- coding: utf-8 -*-

from bs4 import BeautifulSoup
from mistletoe import markdown
from html2text import HTML2Text


def html_to_text(html_str):
    """
    Convert html to raw text
    @param html_str: html string
    @return:
    """
    markdown_str = HTML2Text().handle(html_str)
    html2_str = markdown(markdown_str)
    plain_text = BeautifulSoup(html2_str, features="lxml").getText()
    return plain_text


if __name__ == '__main__':
    html = '''
    <p>Testing paragraph</p>
    <b>Section A</b><br/>
    Hey you,
    can you want to ask me something? <br/>
    <i>Thank you</i>
    '''

    print(html_to_text(html))
