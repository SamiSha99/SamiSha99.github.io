import { ogImage, titleCard } from "../../scripts/og-image.js";
import { bannerSrc } from "../../scripts/post.js";

export default {
    // Meta link preview image for when sharing the page, this is resized from `banner`.
    // Pages without a banner get a generated (through code) title card, pass `banner: false` to disable it.
    image: (data) => {
        if (data.banner === false || !data.title) return undefined;
        const source = data.banner ? `public${bannerSrc(data.banner)}` : titleCard(data.title);
        return ogImage(source, data);
    },
};
