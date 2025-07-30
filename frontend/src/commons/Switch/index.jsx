import * as React from 'react';
import Switch from '@mui/material/Switch';

 const CustomSwitch = (props) => {
  const {checked, setChecked} = props;

  const handleChange = (event) => {
    setChecked(event.target.checked);
  };

  return (
    <Switch
      checked={checked}
      onChange={handleChange}
      inputProps={{ 'aria-label': 'controlled' }}
    />
  );
}

export default CustomSwitch;