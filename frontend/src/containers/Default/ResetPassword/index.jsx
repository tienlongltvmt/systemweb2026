import React,{useEffect,useState} from 'react';
import ResetPasswordComponent from '@components/Default/ResetPassword';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as userActions from '@actions/user';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import {
    bindActionCreators, compose,
} from 'redux';
function ResetPasswordContainer(props) {
    const {userActionCreators,status,history} = props;
    const {isChangePass} = status;
    const { changePassword, resetReducer } = userActionCreators;

    useEffect(() => {
        if (isChangePass) {
            history.replace(PATH_ROUTE.default);
            resetReducer();
        }
    }, [isChangePass]);

    const onSubmitSave = (data) => {
        const paramSend = {};
        paramSend.login = data.email; // todo get email current User
        paramSend.old_password = data.old_password ? data.old_password.trim() : '';
        paramSend.new_password = data.new_password ? data.new_password.trim() : '';
        const paramSendJson = JSON.stringify(paramSend);
        // postResetPassword(paramSendJson);
    };


    return (
        <ResetPasswordComponent 
            onSubmitSave={onSubmitSave}
        />
    );
}
const mapStateToProps = (state) => ({
    status: state.user.status,
});
const mapDispatchToProps = (dispatch) => ({
    userActionCreators: bindActionCreators(userActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);
export default compose(
    withRouter,
    withConnect,
)(ResetPasswordContainer);