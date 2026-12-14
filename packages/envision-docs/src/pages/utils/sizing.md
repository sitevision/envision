---
title: Sizing
description: The Sizing utility offers classes to define elements’ width and height using preset values.
menuSortOrder: 20
---

Sizing utilities provide classes for defining an element’s width and height.

## Usage

Use sizing utilities to define an element’s width or height using preset values.

Classes follow the pattern `env-{property}--{size}`.

### Valid values

#### {property}

- `w` <small>(width)</small>
- `h` <small>(height)</small>

#### {size}

Percentage values for width and height:

- `25`
- `50`
- `75`
- `100`

Keyword values for width:

- `stretch` <small><span class="doc-badge doc-badge--info">2027.01.1</span></small>

Keyword `stretch` makes the element fill the available width with its inline margins included.

### Width examples

```html
<div class="example-sizing-w">
   <div class="env-w--25">25%</div>
   <div class="env-w--50">50%</div>
   <div class="env-w--75">75%</div>
   <div class="env-w--100">100%</div>
   <div class="env-w--stretch env-m-inline-start--xxx-large">
      Stretch with left margin
   </div>
</div>
```

### Height examples

```html
<div class="example-sizing-h">
   <div class="env-h--25">25%</div>
   <div class="env-h--50">50%</div>
   <div class="env-h--75">75%</div>
   <div class="env-h--100">100%</div>
</div>
```

## Max size

Utility classes are also available for constraining elements to their container:

- `env-mw--100` <small>(max-width)</small>
- `env-mw--stretch` <small>(max-width) <span class="doc-badge doc-badge--info">2027.01.1</span></small>
- `env-mh--100` <small>(max-height)</small>
