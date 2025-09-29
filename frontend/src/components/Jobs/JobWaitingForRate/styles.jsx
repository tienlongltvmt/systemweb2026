import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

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
    textButton: {
        margin: 0,
        fontSize: 14,
        fontWeight: 500,
    },
    buttonContainer: {
        display:'flex',
        alignItems: 'end',
        justifyContent: 'right',
    },
    buttonGroup: {
        display: 'flex',
        gap: 12,
        alignItems: 'end',
        justifyContent: 'flex-start',
        position: 'relative',
    },
    boxFilterSearchNumber: {
        position: 'absolute',
        top: 0,
        left: 28,
        backgroundColor: colors.redC1,
        color: colors.white,
        width: 20,
        height: 20,
        borderRadius: '50%',
        textAlign: 'center',
        zIndex: 5,
    },
    boxButtonFilter: {
        display: 'flex',
        justifyContent: 'center',
        gap: 12,
        marginTop: 8,
    },
}));