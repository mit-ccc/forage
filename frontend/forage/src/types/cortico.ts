/**************************************************************
 *
 * Cortico Iframe Embed
 * - https://www.notion.so/corticoai/Help-Desk-Embed-Customization-2162eb81c71380749952d1bb7c1296ac
 *
 ***************************************************************/

export declare namespace CorticoIframeEmbed {
  type FontFamilyOptions =
    | "Lato"
    | "Merriweather"
    | "Montserrat"
    | "Open Sans"
    | "Oswald"
    | "Roboto"
    | "Signika";

  export interface Options {
    type?: "minimal" | "lvn";
    fontWeight?: string;
    fontSize?: string;
    fontFamily?: FontFamilyOptions;
    italics?: boolean;
    highlightColor?: string;
    textColor?: string;
    backgroundColor?: string;
    scrolling?: boolean;
    audioControls?: boolean;
    environment?: "dev" | "prod";
    src?: string;
    secret?: string;
    width?: string;
    height?: string;
  }
}
