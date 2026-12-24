const configData = {
    "language": {
        "enabled": true, // false: English only, hide the language switch (ignores saved Chinese).
        "translateHomeIntro": false, // 首页个人介绍暂用英文；教育经历仍随全站语言切换。
        "defaultLanguage": "en", // "en" or "zh-CN"; a visitor's saved choice takes priority when enabled.
        "chineseFont": "source-han-sans" // "source-han-sans" (思源黑体) or "lxgw-wenkai" (霞鹜文楷).
    },
    "siteName": "Yumin's Site",
    "greeting": "Hello,|this is", // A pipe keeps the desktop line break; mobile joins the greeting.
    "greetingZh": "嗨，",
    "name": "Zheng Yumin",
    "nameZh": "哈哈哈", 
    "title": "Ph.D. Candidate | Nanyang Technological University",
    "titleZh": "博士研究生 | 南洋理工大学",
    "introduction": "Welcome to my homepage!",
    "introductionZh": "欢迎来到我的个人主页。",
    "email": "yumin004@e.ntu.edu.sg",
    "copyrightYear": 2026,
    "siteLayout": {
        "showDesktopPageTitles": true, // true 显示桌面栏目大标题。手机菜单收起时始终显示；首页问候语和具体项目名称独立保留。
        "containerMinWidth": 900, // Fluid sizing starts from this preferred width.
        "containerMaxWidth": 1320, // Maximum container width, including inner padding.
        "fluidSideMargin": 80, // Preferred margin on each side while resizing.
        "contentPadding": 20, // Inner padding on each side of desktop content.
        "mobileContentPadding": 30 // Inner padding on each side on mobile.
    },
    "homeLayout": {
        "horizontalCardLimit": 3, // Switch to the side rail when the next featured card starts to fit.
        "columnGap": 48, // Space between the introduction and vertical filmstrip.
        "railMinWidth": 320,
        "railMaxWidth": 360,
        "paddingTop": 72,
        "paddingBottom": 96,
        "mobilePaddingTop": 40,
        "mobilePaddingBottom": 40,
        "mobileFilmGap": 28, // Space before the horizontal filmstrip on mobile.
        "nameGapZh": 40, // 中文欢迎语到姓名之间的留白；不影响头衔与研究方向。
        "mobileNameGapZh": 28,
        "educationGap": 56 // Space from the introduction/buttons to Education.
    },
    "projectDirectory": {
        "cardPublicationStyle": "badge" // "badge": venue/year DOI links only; "full": include paper titles. Cards only.
    },
    "travelMap": {
        "globeCenterId": "ningbo", // 3D 初始及复位视角，使用 data/travel.js 中的地点 id，不改变平面取景。
        "globeAlbumId": "beijing", // 桌面 3D 旅行相册首次打开的地点，与视角独立。
        "aviationEnabled": false, // false：关闭飞友地图、隐藏切换并使用旅行模式；true：开启。机场数据维护在 data/aviation.js。
        "defaultMode": "places", // "places" 或 "aviation"；优先恢复访客上次选择。
        "aviationInitialView": {
            "airport": "SHA", // 飞友地图首次打开的机场三字码；同次浏览切回时保留后来选择。
            "zoom": 6 // 初始缩放级别（0–7）；不影响后续手动缩放。
        },
        "horizontalWrap": true, // Repeat the world horizontally, including countries and photo pins.
        "worldLayout": "pacific", // "pacific": Eurasia left, Americas right; "atlantic": previous layout.
        "showSummary": false, // true: show the place/country counts above the map.
        "showDates": false, // Keep visits undated; set true to display an optional entry date.
        "wheelZoom": {
            "pixelsPerLevel": 240, // 常见一格滚轮 120 单位约缩放 0.5 级；越小越快。
            "durationMs": 0, // 默认直接响应滚轮；大于 0 可恢复缓动。
            "respectReducedMotion": false, // 地图滚轮保留跟手过渡；设 true 可遵循系统减少动态效果。
            "maxStep": 0.5, // 单个滚轮事件的最大缩放幅度，防止设备上报大数值时突然跳远。
            "settleMs": 140 // 连续滚动停下后，再更新精细底图和完整文字避让；不延迟缩放。
        },
        "placeTransition": {
            "durationMs": 320, // 点击图钉后的平移/缩放缓动；0 为立即定位。
            "focus": "keep-visible", // "keep-visible"：视野内不平移、不自动放大；"center"：每次居中。
            "respectReducedMotion": false // true：遵循系统减少动态效果；false：保留短暂的位置过渡。
        },
        "markers": { // 图钉与数字聚合圆点，单位 CSS px；不随屏幕 DPI 放大。
            "style": "selected-pin", // selected-pin：平时只显示小圆点，选中后显示图钉或飞机；pins：所有地点都显示原有图标。两种样式均保留数字聚合。
            "responsive": true, // false：始终使用 pinWidth / clusterSize。
            "compactBelow": 600, // 地图区域窄于此宽度时使用 compact 尺寸。
            "pinWidth": 24, // 图钉宽度，高度保持原比例；原先是 28。
            "compactPinWidth": 20,
            "clusterSize": 48, // 最大聚合圆标直径。分级起点为 2、3、5、8、12、18、25、35、50、75 个地点。
            "compactClusterSize": 42 // 窄屏沿用同样的十档，按此上限缩放。
        },
        "detail": { // 2D 与 3D 共用分级底图，地球按中心处的显示比例换算缩放级别。
            "enabled": true, // false: 始终使用 50m。
            "minZoom": 4.5 // 切换到 10m 的缩放级别；缩小半级后恢复 50m，避免反复切换。
        },
        "provinceBorders": { // 中国省界：放大到指定级别才加载和显示。
            "enabled": true,
            "minZoom": 3.5,
            "width": 1.2, // 选中中国时，2D、3D 共用的实线宽度（CSS 像素）和透明度。
            "opacity": 0.85
        },
        "cardMode": "photo-first", // 地图上的浮动卡片可选 photo-first（可展开详情）、full（全部显示）、compact（一句配文）。地图下方的卡片始终全部展开。
        "photoLayout": { // 点击图钉后，桌面显示浮动卡片，手机在地图下方展开。
            "height": 680, // 桌面地图高度上限，CSS px；内容过长时卡片移到地图下方。
            "mobilePhotoHeight": 300, // 手机横图的高度上限，CSS px；相框按实际照片比例收紧。
            "mobilePortraitMaxHeight": 520, // 手机竖图的高度上限，同时受视口高度的 58% 限制。
            "transitionMs": 180, // 地图尺寸变化后，重新定位前的缓冲时间，毫秒。
            "imageFadeMs": 140, // 图片加载完成后的轻微交替；0 为直接替换。
            "targetHeight": 420 // 桌面照片的高度上限，卡片样式会进一步限制实际显示高度。
        },
        "labels": { // Zoom levels: larger numbers reveal labels later.
            "motionSettleMs": 40, // 地图停稳后重新避让文字的等待时间，毫秒；移动时文字持续跟随。
            "countryMinZoom": 3,
            "cityMinZoom": 4,
            "cityFontSize": 15,
            "countryOpacity": 0.28,
            "selectedCountryOpacity": 0.82, // 选中国家后的国名不透明度；文字颜色随选中区域底色自动调整。
            "countryMaxFontSize": 64
        },
        "aviationColors": { // 飞友模式独立配色；未列出的颜色沿用下面的 colors。
            "light": {
                "border": "#c9c3b7",
                "visited": "#d9c9a6",
                "selected": "#b99962",
                "selectedBorder": "#816036",
                "provinceBorder": "#937b55",
                "selectedProvinceBorder": "#695330"
            },
            "dark": {
                "border": "#303c4c",
                "visited": "#60523d",
                "selected": "#82643e",
                "selectedBorder": "#b89560",
                "provinceBorder": "#c5ad82",
                "selectedProvinceBorder": "#d9bd8d"
            }
        },
        "colors": { // 旅行地图配色；同时作为飞友模式未单独指定颜色的默认值。
            "light": {
                "ocean": "#dde8f1",
                "land": "#f6f4ef",
                "border": "#b1c0c9",
                "visited": "#aecbbe",
                "selected": "#7bae9d",
                "selectedBorder": "#38695f",
                "provinceBorder": "#496e62",
                "selectedProvinceBorder": "#1e4b42",
                "pin": "#365a99",
                "selectedPin": "#57488c"
            },
            "dark": {
                "ocean": "#0e1a2a",
                "land": "#283b50",
                "border": "#152537",
                "visited": "#70534a",
                "selected": "#975f48",
                "selectedBorder": "#c28e72",
                "provinceBorder": "#eed0bc",
                "selectedProvinceBorder": "#e2bea3",
                "pin": "#8ca9cf",
                "selectedPin": "#dbaf74"
            }
        }
    },
    "socialLinks": [
        // { "icon": "fab fa-twitter", "url": "#", "label": "Twitter" },
        // { "icon": "fab fa-github", "url": "#", "label": "GitHub" },
        // { "icon": "fab fa-linkedin", "url": "#", "label": "LinkedIn" },
        { "icon": "fas fa-people-group", "url": "https://blogs.ntu.edu.sg/sunwoo/", "label": "Lee's group @ NTU", "labelZh": "Lee 课题组 · 南洋理工大学" },
        { "icon": "fas fa-envelope", "url": "mailto:yumin004@e.ntu.edu.sg", "label": "Email", "labelZh": "电子邮箱" },
        { "icon": "fab fa-orcid", "url": "https://orcid.org/0000-0002-2341-1967", "label": "ORCID", "labelZh": "ORCID" },
        { "icon": "fas fa-graduation-cap", "url": "https://scholar.google.com/citations?user=Oi2eZTwAAAAJ&hl=en", "label": "Google Scholar", "labelZh": "谷歌学术" }
    ],
    "aboutMe": [
        "Passionate about Robotics, Signal Processing, and Microelectronics.",
        // "Currently pursuing a Ph.D. at Nanyang Technological University (NTU), Singapore."
    ],
    "aboutMeZh": [
        "机器人 | 信号处理 | 微电子与植入式系统"
    ],
    "education": [
        {
            "year": "2023 - Present",
            "yearZh": "2023 — 至今",
            "degree": "Ph.D. in Electrical and Electronic Engineering",
            "degreeZh": "博士研究生（电气与电子工程）",
            "institution": "Nanyang Technological University (NTU)",
            "institutionZh": "南洋理工大学（NTU）"
        },
        {
            "year": "2021 - 2022",
            "yearZh": "2021 — 2022",
            "degree": "M.Sc. in Computer Control and Automation",
            "degreeZh": "理学硕士（计算机控制与自动化）",
            "institution": "Nanyang Technological University (NTU)",
            "institutionZh": "南洋理工大学（NTU）"
        },
        {
            "year": "2017 - 2021",
            "yearZh": "2017 — 2021",
            "degree": "B.M. in Financial Management",
            "degreeZh": "管理学学士（财务管理）",
            "institution": "Harbin Institute of Technology (HIT)",
            "institutionZh": "哈尔滨工业大学（HIT）"
        },
        {
            "year": "2017 - 2021",
            "yearZh": "2017 — 2021",
            "degree": "B.E. in Measurement and Control Technology and Instruments",
            "degreeZh": "工学学士（测控技术与仪器）",
            "institution": "Harbin Institute of Technology (HIT)",
            "institutionZh": "哈尔滨工业大学（HIT）"
        }
    ],
    // "avatar": ""
};
