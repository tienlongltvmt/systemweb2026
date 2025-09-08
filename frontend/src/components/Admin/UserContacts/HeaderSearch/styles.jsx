// created by vandao on 20/04/2022;
import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    heading:{
        fontWeight: 'bold',
        color: 'rgb(0, 0, 0)',
        fontSize:24,
        lineHeight:'30px',
        padding:'0 16px',
    },
    contentSearch:{
        display:'flex',
        alignContent:'center',
    },
    groupFiled:{
        '& .MuiTypography-root':{
            marginBottom:0
        },
        width:'80%'
    },
    gridItem:{
        marginRight: 8
    },
    divSearch:{
        display: 'flex',
        paddingTop: 8,
    },
    overlayWrap: {
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        zIndex: 5,
        width: '100%',
    },
    searchBox: {
        background: '#FFFFFF',
        borderRadius: 16,
        boxShadow: '0 12px 24px rgba(0,0,0,0.08)',
        padding: '24px 28px',
        marginBottom: 16,
        width: '100%',
        '& .custom-title-style':{
            color: '#151515',
            fontSize: 14,
            fontWeight: 500,
        },
        '& .select__control':{
            minHeight: 44,
        },
        '& .custom-textfield-style': {
            minHeight: 44,
            borderRadius: 8,
            borderColor: '#E3E3E3',
            '& .MuiInputBase-root': {
                minHeight: 42,
            }
        }
    },
    buttonGroup: {
        display: 'flex',
        gap: 12,
        alignItems: 'end',
        justifyContent: 'flex-end',
        [theme.breakpoints.down('lg')]: {
            justifyContent: 'center',
        },
    },
}));
