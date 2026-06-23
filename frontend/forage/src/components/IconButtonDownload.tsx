import { downloadFile } from "@/utils/download";
import { IconButton, Tooltip, type IconButtonProps } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { useState } from "react";

/******************************************
 *
 * IconButtonDownload
 * - Icon button for downloading content.
 *
 ******************************************/

interface IconButtonDownloadProps extends IconButtonProps {
  dataType: "analysis" | "csv";
  data: string | unknown[];
  filename: string;
  tooltip?: string;
}

/**
 *
 */
export const IconButtonDownload = function (props: IconButtonDownloadProps) {
  const { dataType, data, filename, disabled, tooltip = "Download", ...otherProps } = props;
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<boolean>(false);

  const handleDownload = async () => {
    setDownloadError(false);
    setIsDownloading(true);
    try {
      await downloadFile(dataType, data, filename);
      await new Promise((res) => setTimeout(res, 1000));
    } catch (error) {
      console.log(error);
      setDownloadError(true);
    } finally {
      setIsDownloading(false);
    }
  };

  const computedDisabled = isDownloading || disabled;

  return (
    <Tooltip title={downloadError ? "Download Failed" : tooltip}>
      <IconButton
        loading={isDownloading}
        disabled={computedDisabled}
        onClick={handleDownload}
        size="small"
        {...otherProps}
      >
        <DownloadIcon />
      </IconButton>
    </Tooltip>
  );
};
