import { makeStyles } from '@material-ui/styles';
import {colors} from '@constants/colors';

export default makeStyles((theme) => ({
    tabStyles:{
        width: 360,
        // marginTop:-10,
        marginTop:10,
    },
    TabsStyles:{
        backgroundColor: 'white',
        height: 39,
        width: 'auto',
        padding: 0,
        fontSize:16,
        color: colors?.black,
        marginLeft: 10,
        '& .MuiTabs-indicator':{
            height: 4,
            backgroundColor: '#007FFF',
        },
        '& .Mui-selected':{
            fontWeight:'600'
        },
        '& .MuiTab-root': {
            minWidth: 60
        }
    },
    buttonTabStyles:{
        marginRight: 39,
        fontSize: 14,
        height: 39,
        padding: 0,
        zIndex: 1,
    },
    statusContainer:{
        display:'flex',
        marginTop: 26,
        marginLeft: 10,
        marginBottom: 40,
        width: '100%'
    },
    BoxSearchInput: {
        '& .MuiGrid-root': {
          height: 40,
        },
        '& .MuiFormControl-root': {
          height: 40,
        },
        '& .MuiInputBase-root': {
          height: '32px !important',
        },
    },
    rootSearch:{
        display: "flex",
        justifyContent: "flex-start",
        padding: "0 8px",
        gap: 16
      },
    boxSearchButton:{
        "& .MuiButtonBase-root":{
          height:'32px !important',
        }
    }
}));
