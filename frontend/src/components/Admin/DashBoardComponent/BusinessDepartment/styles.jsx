import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    statusContainer:{
        display:'flex',
        flexDirection: 'column',
        marginTop: 0
    },
    boxReviewStyles:{
        width: '50%',
        paddingTop: 20,
        paddingBottom: 20
    },
    boxReviewStylesCenter:{
        width: '50%',
        // borderLeft:'1px solid #CCCCCC',
        // borderRight: '1px solid #CCCCCC',
    },
    boxReviewContainer:{
        width: '100%',
        display:'flex',
        // border: '1px solid #CCCCCC',
        // backgroundColor: '#F5F5F5'
    },
    boxStaffsContainer: {
        width: '100%',
        display:'flex',
        flexWrap: 'wrap',
        alignContent: 'space-between',
    },
    containerStatus:{
        width: '100%',
        marginTop: 10,
    },
    blockWorkDepartment: {
        display: 'flex',
        justifyContent: 'space-around',
        marginTop: 20
    },
    boxLeft: {
        width: '30%'
    },
    boxRight: {
        width: '60%'
    },
    '@media (max-width: 1115px)': {
        blockWorkDepartment: {
            display: 'inherit',
        },
        boxLeft: {
            width: '100%'
        },
        boxRight: {
            width: '100%'
        },
        statusContainer: {
            display: 'flex',
            flexWrap: 'wrap',
            flexDirection: 'inherit',
            justifyContent: 'space-between',
            marginBottom: 10
        },
        containerStatus: {
            width: '49%'
        },
    }
}));
