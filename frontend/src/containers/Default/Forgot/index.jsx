import React,{useEffect,useState} from 'react';
import ForgotComponent from '@components/Default/Forgot';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as actionForgot from '@actions/forgot';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import {
    bindActionCreators, compose,
} from 'redux';
function ForgotContainer(props) {
    const {forgotActionCreators,status, history} = props;
    const [check,setCheck] = useState(false);
    const onSubmitSave = (data) => {
        // const paramSend = {};
        // paramSend.login = data.email;
        // const paramSendJson = JSON.stringify(paramSend);
        // const {postForgot} = forgotActionCreators;
        // postForgot(paramSendJson);
        setCheck(true);
    };

    return (
        <ForgotComponent 
            onSubmitSave={onSubmitSave}
            check={check}
        />
    );
}
const mapStateToProps = (state) => ({
    status: state.forgot.status,
});
const mapDispatchToProps = (dispatch) => ({
    forgotActionCreators: bindActionCreators(actionForgot, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);
export default compose(
    withRouter,
    withConnect,
)(ForgotContainer);