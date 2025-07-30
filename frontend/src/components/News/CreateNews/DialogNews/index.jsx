// created by vandao 13/04/2022
import React from 'react';
import { useParams } from 'react-router';
import ApprovedNewsDialog from './ApprovedNewsDialog';
import SendApprovedNewsDialog from './SendApprovedNewsDialog';
import RefuseNewsDialog from './RefuseNewsDialog';

const DialogNews = (props) => {
    const { type, open, onClose ,dataForm ,handleSendApprove ,setIsLoading} = props;

    const { id } = useParams();

    return (
        <>
            {type === 'action_approve' && (
                <ApprovedNewsDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={type}
                    id={+id}
                    dataForm={dataForm}
                />
            )}
            {type === 'action_send' && (
                <SendApprovedNewsDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={type}
                    id={+id}
                    dataForm={dataForm}
                    handleSendApprove={handleSendApprove}
                    setIsLoading={setIsLoading}
                />
            )}
            {type === 'action_refuse' && (
                <RefuseNewsDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={type}
                    id={+id}
                />
            )}
        </>
    );
};

export default DialogNews;
