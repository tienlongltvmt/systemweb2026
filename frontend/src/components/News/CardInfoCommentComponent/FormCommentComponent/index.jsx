import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import './index.scss';
import { Avatar } from '@material-ui/core';
import images from '@assets/images';
import * as _ from 'lodash';
import { TextFieldDefault } from '@helpers/';
import { useForm } from 'react-hook-form';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import IconEmoji from '@assets/iconEmoji';
import PopoverIcon from './PopoverIcon';
import { IconEmojiLink } from './data';
import { useTranslation } from 'react-i18next';
import Button from '@newCommon/Button';
import IconButton from '@material-ui/core/IconButton';
import { icons } from '@assets/index';

const FormCommentComponent = forwardRef((props, ref) => {
    const {
        avatar,
        id,
        parent_id,
        style,
        handleReload,
        handleReloadTimeline,
        idFocus,
        listIconUsed,
        setListIconUsed,
    } = props;
    const { handleSubmit, control, reset, getValues, watch, setValue } = useForm();
    const { t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const dataUserInfo = getUserProfileLogin();
    const [inputCmt, setInputCmt] = useState('');
    const domComment = document.getElementById(`timeline-${idFocus}`);
    const inputRef = useRef();
    const onSubmit = (values) => {
        const param = {
            data: {
                login: userInfo.login,
                params: {
                    id: +id,
                    data: {
                        ...values,
                        parent_id: parent_id ? +parent_id : false,
                    },
                },
            },
            key: 'insider.news',
            method: 'create_comment_news',
        };
        handleCreateComment(param);
    };
    const handleCreateComment = (data) => {
        commonApi(data)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { STATUS_CODE, RESULT, MESSAGE } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    handleReload();
                    handleReloadTimeline();
                    inputRef.current.value = '';
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_binh_luan_bai_dang'));
                }
            })
            .catch((err) => {
                toastFail(
                    err?.result?.MESSAGE
                        ? err?.result?.MESSAGE
                        : t('da_co_loi_xay_ra_khi_binh_luan_bai_dang')
                );
            });
    };

    function pasteHtmlAtCaret(html, selectPastedContent) {
        var sel, range;
        if (window.getSelection) {
            // IE9 and non-IE
            sel = window.getSelection();
            if (sel.getRangeAt && sel.rangeCount) {
                range = sel.getRangeAt(0);
                range.deleteContents();

                // Range.createContextualFragment() would be useful here but is
                // only relatively recently standardized and is not supported in
                // some browsers (IE9, for one)
                var el = document.createElement('div');
                el.innerHTML = html;
                var frag = document.createDocumentFragment(),
                    node,
                    lastNode;
                while ((node = el.firstChild)) {
                    lastNode = frag.appendChild(node);
                }
                var firstNode = frag.firstChild;
                range.insertNode(frag);

                // Preserve the selection
                if (lastNode) {
                    range = range.cloneRange();
                    range.setStartAfter(lastNode);
                    if (selectPastedContent) {
                        range.setStartBefore(firstNode);
                    } else {
                        range.collapse(true);
                    }
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
            }
        } else if ((sel = document.selection) && sel.type != 'Control') {
            // IE < 9
            var originalRange = sel.createRange();
            originalRange.collapse(true);
            sel.createRange().pasteHTML(html);
            if (selectPastedContent) {
                range = sel.createRange();
                range.setEndPoint('StartToStart', originalRange);
                range.select();
            }
        }
    }
    // lấy vị trí hiện tại trong div contenteditable
    function getCaretCharOffset(element) {
        var caretOffset = 0;

        if (window.getSelection) {
            var range = window.getSelection().getRangeAt(0);
            var preCaretRange = range.cloneRange();
            preCaretRange.selectNodeContents(element);
            preCaretRange.setEnd(range.endContainer, range.endOffset);
            caretOffset = preCaretRange.toString().length;
        } else if (document.selection && document.selection.type != 'Control') {
            var textRange = document.selection.createRange();
            var preCaretTextRange = document.body.createTextRange();
            preCaretTextRange.moveToElementText(element);
            preCaretTextRange.setEndPoint('EndToEnd', textRange);
            caretOffset = preCaretTextRange.text.length;
        }

        return caretOffset;
    }

    const handleSelectedIcon = (item) => {
        domComment.focus();
        pasteHtmlAtCaret(
            `<div contentEditable="false" class="emoji-sizer emoji-outer"><img src=${
                IconEmojiLink[item.id]
            } alt='' style="width:20px!important ;height:20px !important;""/></div><span class="span-emoji"></span>`
        );
    };

    const handleChangeInput = (e) => {
        setValue('name', e.target.value);
        setInputCmt(e.target.value);
    };
    const handleKeyPress = (e) => {
        const dom = document.getElementById(`timeline-${idFocus}`);
        if (e.charCode == 13 && !e.shiftKey) {
            const name = getValues('name');
            if (name?.trim() === '' || dom?.childNodes.length === 0 || !ref) {
                toastFail(t('khong_duoc_de_trong_noi_dung_binh_luan'));
                return;
            }

            if (dom) {
                const clone = dom.cloneNode(true);
                clone.contentEditable = 'false';
                clone.id = '';
                onSubmit({ name: `${clone.outerHTML}` });
            } else {
                onSubmit({ name: e.target.value });
            }
        }
    };
    const handleClickDiv = () => {
        if (domComment) {
            domComment.focus();
        } else {
            inputRef.current?.focus();
        }

        // setPosition(getCaretCharOffset(domComment));
    };

    useImperativeHandle(ref, () => ({
        focusInput: () => {
            inputRef.current?.focus();
        },
    }));

    return (
        <form
            onSubmit={handleSubmit && handleSubmit(onSubmit)}
            className='add-comment'
            style={style}
        >
            <Avatar
                alt=''
                src={
                    dataUserInfo?.avatar_url ? `${dataUserInfo?.avatar_url}` : images?.avatarDefault
                }
                className='avatar'
                size={48}
            />
            {/* <TextFieldDefault
                id={`timeline-${idFocus}`}
                placeholder="Viết bình luận"
                name="name"
                control={control}
                isNoLabel={true}
                textDefault={watch()?.name}
                handleOnChange={()=>{}}
                InputProps={{
                    endAdornment:<PopoverIcon handleSelected={handleSelectedIcon}/>
                }}
            /> */}
            <div className='div-chat' onClick={handleClickDiv}>
                <textarea
                    className='root-chat'
                    maxLength={255}
                    id={`timeline-${idFocus}`}
                    ref={inputRef}
                    onChange={handleChangeInput}
                    onKeyPress={handleKeyPress}
                    placeholder='Bạn nghĩ gì về bài viết này'
                    rows={2}
                />
                <div className='action-row'>
                    <IconButton className='icon-attach'>
                        <img style={{ width: '24px', height: '24px' }} src={icons?.attach}/>
                    </IconButton>
                    <Button
                        width='96px'
                        disabled={!inputCmt?.trim()}
                        height='36px'
                        onClick={handleSubmit(onSubmit)}
                    >
                        Bình luận
                    </Button>
                </div>
            </div>
        </form>
    );
});

export default FormCommentComponent;
