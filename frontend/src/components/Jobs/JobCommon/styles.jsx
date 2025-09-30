import { makeStyles } from '@material-ui/styles';

export default makeStyles(theme => ({
    containerPage:{
        backgroundColor: '#F8F8F8',
        '& .root-page-custom':{
            overflow: 'visible',
            backgroundColor: '#F8F8F8',
        },
        '& .container-page-custom':{
            overflow: 'visible',
            backgroundColor: '#F8F8F8',
            padding: 0,
        },
        '& .paging-page-custom':{
            margin: '0px !important',
        },
    },
    containerFilter: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: '20px',
    },
    containerAction: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: '20px',
        display: 'flex',
        justifyContent: 'space-between',
    },
    containerTable: {
        backgroundColor: '#FFFFFF',
        padding: '0px 20px',
        borderRadius: 0,
    },
    containerPagination: {
        backgroundColor: '#FFFFFF',
        padding: '15px 20px',
        borderTopRightRadius: 0,
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    buttonFilter: {
        display:'flex',
        alignItems: 'end',
        justifyContent: 'flex-end',
        gap:16
    },
    textButton: {
        margin: 0,
        fontSize: 14,
        fontWeight: 500,
    },
}));