import React,{useState,useEffect,useRef} from 'react';
import {Popper, Button, Checkbox, ListItemIcon, ListItem, List, ListItemText,} from '@material-ui/core';
import useStyles from './styles';
import {colors} from '@constants/colors';
import {icons} from '@assets/index';
import HeaderChat from './HeaderChat';
import FooterChat from './FooterChat';
import BodyChat from './BodyChat';
import { acceptFileUpload ,typeImage,iconTypeFile} from '@constants/defaultValue';
import { useDropzone } from 'react-dropzone';
import PreviewFiles from './PreviewFile';
import AddMember from './AddMember';
import ListFileShared from './ListFileShared';
import ListMember from './ListMember';
import {convertDateTimeByTimezone} from '@commons/utils';
import {
    inviteMemberApi,getMessageReceiveApi,getMessageSendApi,downloadFileApi
} from '@services/apis/chat';
import { getUserInfoAruze } from '@commons/storage';

function ChatComponent(props) {
    const { 
        handleCloseChat,
       fetchListMember,fetchListFileShared,
        channelSelected,
        onClickSearchStaff,inviteMember,isHidden
    } = props;
    const classes = useStyles();
    
    const [openDialogChat, setOpenDialogChat] = useState(false);
    const [titleDialog, setTitleDialog] = useState('');
    const [actionsDialog, setActionsDialog] = useState(false);
    const [dataRaw, setDataRaw] = useState([]);
    const [dataChat, setDataChat] = useState([]);
    const [totalPageChat, setTotalPageChat] = useState(0);
    const [isScrollBottom,setIsScrollBottom] = useState(false);
    const [isLoadingFirst, setIsLoadingFirst] = useState(false);
    const [stateChat, setStateChat] = useState({
        message:'',
        files:[]
    });
    const [disable, setDisable] = useState(false);
    const [paginationChat,setPaginationChat] = useState({
        limit:5,page:3
        // limit:20,page:1
    });
    const reloadDefault = {
        limit:10,page:1
        // limit:30,page:1
    };

    useEffect(() => {
        if(channelSelected?.channel_id){
            fetchDataChat();
        }
    }, [channelSelected?.channel_id]);

    async function downloadFile (attachment_id){
        const data = await downloadFileApi({
            channel_id:channelSelected?.channel_id,
            attachment_ids:[attachment_id]
        });
        const result = data?.data?.result;
        if(result?.RESULT == 'SUCCESS' && result?.list_file &&
        result?.list_file.length>0){
            result?.list_file.map(item=> {
                // eslint-disable-next-line no-undef
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click();  // IE: "Access is denied"; see: https://connect.microsoft.com/IE/feedback/details/797361/ie-10-treats-blob-url-as-cross-origin-and-denies-access
            });
        }
    };

    async function handleScroll(event){
        let element = event.target;
        if (element.scrollTop===0 && paginationChat?.page < totalPageChat) {
            //fetch messages
            const data =  await getMessageReceiveApi({
                limit:paginationChat?.limit,
                page:paginationChat?.page+1,
                channel_ids:[channelSelected?.channel_id]
            });
            if(data?.data?.result?.RESULT ==='SUCCESS'){
                const dataChatTmp = data?.data?.result?.list_messages_order;
                const dataRawTmp = [...dataRaw,...dataChatTmp];
                const totalPageTmp = Math.floor(data?.data?.result?.total_record/5) + 1;
                setTotalPageChat(totalPageTmp);
                setPaginationChat({
                    ...paginationChat,
                    page:paginationChat?.page+1
                });
                setDataRaw(dataRawTmp);
                convertListChat(dataRawTmp);
            }
        }
    };

    async function fetchDataChat(){
        const data =  await getMessageReceiveApi({
            ...reloadDefault,
            channel_ids:[channelSelected?.channel_id]
        });
        if(data?.data?.result?.RESULT ==='SUCCESS'){
            const dataChatTmp = data?.data?.result?.list_messages_order;
            const totalPageTmp = Math.floor(data?.data?.result?.total_record/5) + 1;
            setTotalPageChat(totalPageTmp);
            setDataRaw(dataChatTmp);
            setIsLoadingFirst(true)
            convertListChat(dataChatTmp);
        }
    };

    async function onClickSendMessage(){
        const userInfoAruze = getUserInfoAruze();
        if(stateChat?.message || stateChat?.files.length>0){
            const params ={
                login:userInfoAruze?.login,
                channel_id:channelSelected?.channel_id,
                ...stateChat,
            };
            const dataSend = await getMessageSendApi(params);
            if(dataSend && dataSend?.data?.result?.RESULT=='SUCCESS'){
                fetchDataChat(); 
                setIsScrollBottom(true);
            }
            return setStateChat({
                message:'',
                files:[]
            });
        }
    };

    const convertListChat = (dataChatTmp) => {
        const listChat = [];
        dataChatTmp.sort(function (a, b) {
            return new Date(a?.write_date) - new Date(b?.write_date);
        });
       Array.isArray(dataChatTmp) && dataChatTmp.map(item => {
            const dateLocal = convertDateTimeByTimezone(item?.write_date,'YYYY/MM/DD HH:mm:ss');
            const lengthListChat = listChat.length;
            const lengthMessage = listChat[lengthListChat - 1]?.message.length;
            const oldDate = listChat[lengthListChat - 1]?.message[lengthMessage-1].writtenAt;
            const isBreakTime = Math.abs(new Date(oldDate).getTime() - new Date(dateLocal).getTime())>600000;
            if (lengthListChat > 0 && listChat[lengthListChat - 1]?.user_id === item?.user_id
                && !isBreakTime
            ) {
                return listChat[lengthListChat - 1].message.push({
                    text: item?.body,
                    files:item?.attachment_url,
                    writtenAt:dateLocal
                });
            } else {
                return listChat.push({
                    avatar_url: item?.avatar_url[0]?.b64_file ,
                    department_name: item?.department_name,
                    user_id: item?.user_id,
                    user_name: item?.user_name,
                    message: [
                        {
                            text: item?.body,
                            files:item?.attachment_url,
                            writtenAt:dateLocal
                        }
                    ],
                    breakTime: lengthListChat===0 || isBreakTime
                });
            } 
        });
        setDataChat(listChat);
    };

    //message 
    const handleChange = (event) => {
        const value = event?.target?.value;
        setStateChat({
            ...stateChat,
            message:value
        });
        return setDisable(Boolean(value));
    };
    //
    const {getRootProps, getInputProps} = useDropzone({
        accept: acceptFileUpload,
        onDrop: acceptedFiles => {
            setStateChat({
                ...stateChat,
                files:acceptedFiles.map(file => Object.assign(file, {
                    preview: URL.createObjectURL(file)
                }))
            });
        }
    });

    function removeItem(lastModified) {
        const tmpArray  = stateChat?.files;
        const index = stateChat?.files.findIndex(item=> item?.lastModified ===lastModified);
        if (index !== -1) {
            tmpArray.splice(index, 1);
        }
        return setStateChat({
            ...stateChat,
            files:tmpArray
        });
    };
    
    async function openDialogAddMember (){
        setTitleDialog('Thêm thành viên');
        setActionsDialog('add-member');
        await fetchListMember(channelSelected?.channel_id);
        setOpenDialogChat(true);
    };
    async function openDialogShowFile (){
        setTitleDialog('File đã chia sẻ');
        setActionsDialog('file-shared');
        await fetchListFileShared(channelSelected?.channel_id);
        setOpenDialogChat(true);
    };
    async function openDialogShowMember () {
        setTitleDialog('Thành viên');
        setActionsDialog('member');
        await fetchListMember(channelSelected?.channel_id);
        setOpenDialogChat(true);
    };
    const closeDialog = () => {
        setOpenDialogChat(false);
    };
    return (
        <div className={classes.boxPoper}
            id={channelSelected?.channel_id}
            style={{display:isHidden ? 'none' : 'block'}}
            // ref={refChat}
        >
            <HeaderChat
                openDialogChat={openDialogChat}
                openDialogAddMember={openDialogAddMember}
                openDialogShowFile={openDialogShowFile}
                openDialogShowMember={openDialogShowMember}
                onClosePopover ={handleCloseChat}
                channelSelected={channelSelected}
                isHidden={isHidden}
            />
            <BodyChat dataChat={dataChat}
                listAttach={ stateChat?.files}
                handleScroll={handleScroll}
                isScrollBottom={isScrollBottom}
                paginationChat={paginationChat}
                downloadFile={downloadFile}
                isLoadingFirst={isLoadingFirst}
            />  
            <PreviewFiles
                handleRemoveFile={removeItem}
                listItem={stateChat?.files} 
            />
            <FooterChat getRootProps={getRootProps}
                getInputProps={getInputProps}
                stateChat={stateChat}
                handleDataChat={handleChange}
                onClickSendMessage={onClickSendMessage}
            />
            <AddMember
                content={titleDialog}
                typeActions={actionsDialog}
                visible={openDialogChat}
                inviteMember={inviteMember}
                onCloseDialog={closeDialog}
                channelSelected={channelSelected}
                onClickSearchStaff ={onClickSearchStaff} />
            <ListFileShared
                content={titleDialog}
                typeActions={actionsDialog}
                visible={openDialogChat}
                downloadFile={downloadFile}
                onCloseDialog={closeDialog} />
            <ListMember
                content={titleDialog}
                typeActions={actionsDialog}
                visible={openDialogChat}
                onCloseDialog={closeDialog} />
        </div>
    );
    
}

export default ChatComponent;