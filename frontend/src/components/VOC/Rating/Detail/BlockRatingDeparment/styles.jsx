import { makeStyles } from '@material-ui/core/styles';
export default makeStyles((theme) => ({
    avatarStyle: {
        width: 40,
        height: 40,
        borderRadius: '50%',
        marginRight: 15,
    },
    isBoxRated: {
        border: '1px solid green',
    },
    boxSelectDepartment: {
        border: '1px solid #F29D41',
        padding: '16px 0px 16px 16px',
        width: '95%',
        borderRadius: 10,
        boxShadow:
            '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        marginLeft: 10,
        marginBottom: 12,
    },
    boxDefaultDepartment: {
        padding: '16px 0px 16px 16px',
        width: '95%',
        borderRadius: 10,
        boxShadow:
            '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        marginLeft: 10,
        marginBottom: 12,
        position: 'relative',
    },
    boxError: {
        background: '#FFFFFF',
        border: '1px solid #E12A00',
        boxShadow:
            '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        borderRadius: 10,
    },
    fontStyle: {
        fontSize: 16,
        color: '#343434',
        fontWeight: 500,
        paddingBottom: 8,
        lineHeight: '24px',
    },
    titleError: {
        color: '#E12A00',
        fontSize: 16,
        fontWeight: 500,
        lineHeight: '24px',
    },
    whiteRating: {
        background: '#F9F1DA',
        borderRadius: '90px 0 75px 90px',
        height: 22,
        padding:4,
        width: 'fit-content',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 500,
        fontSize: 12,
        lineHeight: '14px',
        color: '#A96E2D',
        position: 'absolute',
        right: 0,
        bottom: 0,
        minWidth:80
    },
    rated:{
        background:'green',
        color:'white'
    },
    unrate:{
        background:'red',
        color:'white'
    },
    head: {
        display: 'flex',
        alignItems: 'center',
    },
}));
