import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        width: '100%',
        minHeight: 40,
        // height: 30,
        display: 'flex',
        alignItems: 'center',
        justifyContent:'space-between',
        
        paddingTop:10,
        marginTop:-12
    },
    txtCurrentPage: {
        fontSize: 14, 
        fontWeight: 400,
        color: colors?.black,
    },
    txtOverDate: {
        fontSize: 14, 
        fontWeight: 400,
        color: '#FF0000',
    },
    paginationList: {
    },
    viewRight: {
        width:'15%'
    },
    ul: {
        '& .MuiPaginationItem-root': {
            color: colors?.dimBlack,
            // backgroundColor:colors?.lightYellow,
            borderColor:colors?.borderGray
        },
        '& .MuiPaginationItem-page.Mui-selected': {
            backgroundColor: colors?.lightGray,
            color:colors?.white
        }
    },
    '@media (max-width: 1115px)': {
        txtCurrentPage: {
            textAlign: 'center'
        },
        txtOverDate: {
            textAlign: 'center'
        },
    },
    '@media (max-width: 836px)': {
        rowExportExcel: {
            justifyContent: 'center !important',
            marginTop: 15
        },
    }
    
}));