import  { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root:{
        borderRadius: 20,
        paddingTop: '0',
        paddingBottom: '0',
    },
    listItem: {
        borderWidth:0,
        borderTopWidth: 1, borderColor: colors?.borderGray,
        borderStyle:'solid',
        '&.MuiListItem-dense':{
            paddingTop: '10px',
            paddingBottom: '10px'
        },
        '&:first-child': {
            borderWidth:0,
        },
    },
    buttonFilter: {
        width: 40,
        minWidth:40,
        height: 40,
        borderRadius: 20,
        padding: 0,
        borderWidth: 1, borderColor: colors?.dimWhite,
        borderStyle:'solid',
        '& focus': {
            borderColor:colors?.blueActive,},
        '&:hover': {
            borderColor:colors?.blueActive,},
    },
    iconFilter: {
        width: 15, height: 15,
        marginRight:8
    },
    listText: {
        fontSize: 14, fontWeight: 400,
        color:colors?.lightBlack
    },
    iconInHeader: {
      position: 'relative',
    },
    dropdown: {
      position: 'absolute',
      top: '105%',
      left: '0',
      transform: 'translateX(-50%)',
      backgroundColor: '#fff',
      borderRadius: '4px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      zIndex: 1300,
      minWidth: '120px',
      width: 'fit-content',
      maxWidth: '400px',
    }
    
}));