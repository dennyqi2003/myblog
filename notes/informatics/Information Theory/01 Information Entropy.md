[^Date]: 2024.02.26
[^Title]: 信息熵
[^Tag]: Informatics, Information Theory
[^Order]: 1

## 熵

对于离散分布$(p_1,\cdots,p_n)$，定义这个分布的“信息熵(information entropy)”为

$$
H(p_1,\cdots,p_n)=\sum p_i\log_2 \dfrac{1}{p_i}
$$

对于离散随机变量$X$，用$H(X)$表示它的概率质量函数对应的离散分布的熵，也即

$$
H(X)=\sum\limits_{x \in \mathcal{X}}p(x)\log \dfrac{1}{p(x)}
$$

把这称为随机变量的熵。从期望的角度，这等价于$H(X)=\mathbb{E}\left[\log \dfrac{1}{p(x)}\right]$。

对于一个随机变量$X$，当其均匀分布时，它就具有最大的熵。而只要分布稍不均匀，熵就会降低。◁ 均匀分布时，$H(X)=\log |\mathcal{X}|$。对于$H(X)=\sum\limits_{x\in \mathcal{X}} p(x)\log \dfrac{1}{p(x)}$，我们把它看作在上凸函数$\log x$上分别以$p(x)$的权重选取$x_i=\dfrac{1}{p(x)}$，由Jensen不等式可得$H(X) \leq \log\left(\sum\limits_{x\in \mathcal{X}}p(x) \cdot \dfrac{1}{p(x)}\right)=\log |\mathcal{X}|$。证毕。由此可见，离散的随机变量的熵始终满足$0\leq H(X)\leq \log |\mathcal{X}|$，均匀分布时取到最大值。当$p(x)=\dfrac{1}{| \mathcal{X}|}$时取到等号。▷

## 联合熵

两个随机变量的联合分布可以导出“联合熵(joint entropy)”。这一定义是自然的，因为熵是一个仅仅关于分布的函数，只需要一组离散的概率密度就可以定义。设$X,Y$有联合分布的密度函数$p(x,y)$，则$X,Y$的联合熵为

$$
H(X,Y)=\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{Y}}p(x,y)\log \dfrac{1}{p(x,y)}
$$

从期望的角度$H(X,Y)=\mathbb{E}\left[\log \dfrac{1}{p(X,Y)}\right]$。从矩阵的角度，把$(X,Y)$看作一个整体的随机向量，那么$X,Y$联合分布的概率密度实际就是这个随机向量的概率分布。

$H(X,Y)=H(Y,X)$。◁ 由对称性易得。▷

$H(X,X)=H(X)$。◁ 计算可得$\begin{aligned}H(X,X)=-\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{X}}p(x,y)\log p(x,y)=-\sum\limits_{x \in \mathcal{X}}p(x,x)\log p(x,x) =-\sum\limits_{x\in\mathcal{X}}p(x)\log p(x)=H(X)\end{aligned}$。▷

如果$X$是$Y$的函数，那么$H(X,Y)=H(Y)$。◁ $Y$确定时$X$会被唯一确定，那么$y$确定时使得$p(x,y)>0$的只有唯一的$x$，因此$p(x,y)=p(y)$。代入定义可得$H(X,Y)=-\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{Y}}p(x,y)\log p(x,y) =-\sum\limits_{y \in \mathcal{Y}}p(y)\log p(y)=H(Y)$。▷

如果$X,Y$独立，$H(X,Y)=H(X)+H(Y)$。◁ 根据独立的定义，$p(x,y)=p(x)p(y)$。那么$H(X,Y)=-\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{Y}}p(x)p(y)[\log p(x)+\log p(y)] =-\sum\limits_{x \in \mathcal{X}}p(x)\log p(x)\sum\limits_{y \in \mathcal{Y}}p(y)-\sum\limits_{x \in \mathcal{X}}p(x)\sum\limits_{y \in \mathcal{Y}}p(y)\log p(y) =H(X)+H(Y)$。▷

联合熵可以推广到多元：$H(X_1,\cdots,X_n)=-\sum p(x_1,\cdots,x_n)\log p(x_1,\cdots,x_n) =-\mathbb{E}[\log p(X_1,\cdots,X_n)]$。

## 条件熵

给定两个离散随机变量$X,Y$，$p(Y\mid X=x)$也是一个概率分布（条件分布），由此定义$H(Y\mid X=x)=\sum\limits_{y\in \mathcal{Y}}p(y\mid X=x)\log \dfrac{1}{p(y\mid X=x)}$，称为“$X=x$时$Y$的条件熵(conditional entropy)”。从期望的角度$H(Y\mid X=x)=\mathbb{E}\left[\log \dfrac{1}{p(y\mid X=x)}\right]$。

基于$H(Y\mid X=x)$，定义$Y$关于$X$的条件熵$H(Y \mid X)=\sum\limits_{x \in \mathcal{X}}p(x)H(Y\mid X=x)$。展开$H(Y\mid X=x)$这一项，得到$H(Y\mid X)=-\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in\mathcal{Y}}p(x)p(y\mid x)\log p(y\mid x)$。而$p(x)p(y\mid x)=p(x,y)$，因此得到条件熵的一般定义

$$
H(Y\mid X)=\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in\mathcal{Y}}p(x,y)\log \dfrac{1}{p(y\mid x)}
$$

从期望的角度$H(Y\mid X)=\mathbb{E}\left[\log \dfrac{1}{p(Y\mid X)}\right]$。

注意，$H(X\mid Y)$一般不等于$H(Y \mid X)$。但可以证明熵的“链式法则(chain rule)”：$H(X\mid Y)+H(Y)=H(Y\mid X)+H(X)=H(X,Y)$。◁ 根据概率的链式法则$p(x,y)=p(x\mid y)p(y)$，$H(X,Y)=-\mathbb{E}[\log p(X,Y)]=-\mathbb{E}[\log p(X\mid Y)+\log p(Y)] =H(X\mid Y)+H(Y)$。另一个等号同理。▷

链式法则可以推广到$n$元情形：$H(X_1,\cdots,X_n)=\sum\limits_{i=1}^{n}H(X_i\mid X_{i-1},\cdots,X_1)$。◁ 同样基于概率的链式法则。▷

$H(X,Y\mid Z)=H(X\mid Z)+H(Y\mid X,Z)$。◁ 根据条件概率的定义$p(x,y\mid z)=p(x\mid z)\cdot p(y\mid x,z)$易证。▷

当$X$是$Y$的函数时，$H(X\mid Y)=0$。◁ 由联合熵的性质，$H(X,Y)=H(Y)$。由链式法则$H(X,Y)=H(Y)+H(X\mid Y)$。因此$H(X\mid Y)=0$。▷

反方向，如果$H(X\mid Y)=0$，则$X$是$Y$的函数。◁ $\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in\mathcal{Y}}p(x,y)\log p(x\mid y)=0$，这当且仅当$p(x\mid y)$恒等于1，也即$y$确定$x$确定，也即$X$是$Y$的函数。▷

因此，$X$是$Y$的函数 $\iff H(X\mid Y)=0$。

## 交叉熵

回顾[月球车](/post/2vzeid/#例一二进制编码)的例子。当统计概率为$1/2$向上，$1/4$向下，$1/8$向左或向右时，最优的（但我们还尚不能证明）一种无前缀编码方案是：上(0)，下(10)，左(110)，右(111)。这个方案给出的控制一次的期望信息量是$1\cdot 1/2+2\cdot 1/4+3\cdot 1/8+3\cdot 1/8=7/4$。

现在假设小车开始执行一个不同的任务了，在这个新任务里，上和下的概率变成了$1/8$，左的概率变成$1/4$，右的概率是$1/2$。此时应当有一套新的编码来适应新的概率分布。最优的新方案依然应该让期望信息量为$7/4$。但假如控制中心不改变编码方案，依然采用上(0)，下(10)，左(110)，右(111)，那么期望的信息量是$1\cdot 1/8+2\cdot 1/8+3\cdot 1/4+3\cdot 1/2=21/8$。和最优方案相比，浪费了$7/8$的信息量。

从上面这个例子中，出现了一个两种分布之间信息量“差距”的量。当分布的权重发生变化而编码方式不变时，会产生一定的信息的浪费。设原先的分布为$q$，后来的分布为$p$。原先$q(x)$会用$\log \dfrac{1}{q(x)}$ bit 来编码，那么分布换成$p$以后按照原先的方式编码就会得到需要

$$
\sum\limits_{x\in \mathcal{X}}p(x)\log\dfrac{1}{q(x)}
$$

这称为分布$q$相对于分布$p$的交叉熵(cross entropy)。

而对于分布$p$，最优的编码方式所需要的bit数为$-\sum\limits_{x\in\mathcal{X}}p(x)\log p(x)$。所以浪费的信息量就是$-\sum\limits_{x\in\mathcal{X}}p(x)\log q(x)-(-\sum\limits_{x\in\mathcal{X}}p(x)\log p(x))$，整理得

$$
\sum\limits_{x \in \mathcal{X}}p(x)\log \dfrac{p(x)}{q(x)}
$$

这称为Kullback-Leibler divergence，简写为KL-divergence(KL-散度)，记为$D(p(x)\|q(x))$。注意，KL-divergence不具有对称性，也即$D(p(x)\|q(x))=D(q(x)\| p(x))$并不总是成立。

下面我们证明，对于任何$p,q$，始终成立$D(p(x)\|q(x))\geq 0$。◁ $D(p(x)\|q(x))=\sum\limits_{x \in \mathcal{X}}p(x)\log \dfrac{p(x)}{q(x)}=-\sum\limits_{x \in \mathcal{X}}p(x)\log \dfrac{q(x)}{p(x)}$。由于$\log$是上凸函数，根据Jensen不等式有$\sum\limits_{x \in \mathcal{X}}p(x)\log \dfrac{q(x)}{p(x)}\leq\log \left(\sum\limits_{x \in \mathcal{X}} p(x)\cdot \dfrac{q(x)}{p(x)}\right) =\log 1 = 0$。因此$D(p\|q)\geq 0$。由于Jensen不等式只在所有点都重合时取等，因此当且仅当$p,q$为同一分布时$D(p\|q)=0$。▷

> 作为例子，我们取$q$为均匀分布，也即$q(x)\equiv \dfrac{1}{|\mathcal{X}|}$，那么$D(p\|q)=\sum\limits_{x}p(x)\log p(x)+\sum\limits_xp(x)\log |\mathcal{X}| =\log|\mathcal{X}|-H(X)$。由于$D(p||q)\geq 0$，这再次表明$H(X)$只能在均匀分布时取到最大值$\log |\mathcal{X}|$。后续在微分熵中，这是更普适的证明方法。

## 互信息

给定$X$和$Y$，$p(x,y)$是$\mathcal{X\times Y}$上的一个分布，$p(x)p(y)$也是$\mathcal{X\times Y}$上的一个分布。那么，这两个分布一定满足KL-divergence $\geq 0$。也即$D(p(x,y)||p(x)p(y))=\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{Y}}p(x,y)\log \dfrac{p(x,y)}{p(x)p(y)}\geq 0$。把这个量称为$X,Y$的“互信息(mutual information)”。有
$$
I(X;Y)\geq 0
$$
这称为“信息不等式(Information Inequality)”。

$X,Y$独立时，互信息$I(X;Y)=0$。◁ $X,Y$独立时$p(x,y)=p(x)p(y)$，因此$\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{Y}}p(x,y)\log \dfrac{p(x,y)}{p(x)p(y)}=\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{Y}}p(x,y)\log 1=0$。▷

由定义可得$I(X;Y)=I(Y;X)$，说明互信息具有对称性。

$I(X;Y)=H(Y)-H(Y\mid X)$。◁ 由$p(x,y)=p(x)p(y\mid x)$，有$\dfrac{p(x,y)}{p(x)p(y)}=\dfrac{p(y\mid x)}{p(y)}$。于是$I(X;Y)=\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{Y}}p(x,y)\log p(y\mid x)-\sum\limits_{x \in \mathcal{X}}\sum\limits_{y \in \mathcal{Y}}p(x,y)\log p(y)$。第一项按条件熵的定义等于$-H(Y\mid X)$。第二项先对$x$求和，由$\sum\limits_{x \in \mathcal{X}}p(x,y)=p(y)$，它等于$-\sum\limits_{y \in \mathcal{Y}}p(y)\log p(y)=H(Y)$。因此$I(X;Y)=H(Y)-H(Y\mid X)$。▷

对称的，$I(X;Y)=H(X)-H(X\mid Y)$。◁ 由互信息的对称性$I(X;Y)=I(Y;X)$，把上式中$X,Y$的角色互换即得$I(Y;X)=H(X)-H(X\mid Y)$。▷

## 信息图

$X,Y$的熵、联合熵、互信息始终满足

$$
H(X,Y)=H(X)+H(Y)-I(X;Y)
$$

这意味着，我们可以用韦恩图来理解熵与互信息的关系：$H(X),H(Y)$是单个圆的面积，$H(X,Y)$是并集的面积，而$I(X;Y)$是交集的面积。$H(X\mid Y)$是$Y$去掉$X$部分的面积，$H(Y\mid X)$是$X$去掉$Y$部分的面积。这称为“信息图(The Information Diagram)”：

<div align=center><img src="../../image/diagram1.gif" alt="image-20240304165448878" style="zoom:33%;" /></div>

我们可以把信息图推广到以下的三元情形：

<div align=center><img src="../../image/diagram2.gif" alt="image-20240304165358837" style="zoom:50%;" /></div>

在熵与联合熵中，只会涉及逗号与竖线，其中逗号表示对两块面积取并，竖线表示去除对应部分的面积，逗号的优先级高于竖线。在互信息中，会出现分号，其中分号表示对两块面积取交，分号的优先级高于竖线，低于逗号。综合起来，优先级从高到低为`,` > `;` > `|`。

其中，$I(X;Y\mid Z)=H(X\mid Z)-H(X\mid Y,Z)$称为“条件互信息(conditional mutual information)”。条件互信息也具有非负性。

$I(X_1;X_2;X_3)$仅仅是一个形式上的记号，它并不是互信息，不具有非负性（它也是信息图中唯一可能取负值的一片区域。我们可以证明，当$X=Y=Z$时$I(X;Y;Z)>0$，而$Z=X+Y$时$I(X;Y;Z)<0$。）

信息图为我们完整描述了三元以内的所有熵与互信息之间的等式关系。而对于三元以上的信息图，我们不能找到一个把它在平面上画出来的简单方式。但是可以验证，以下基于信息图的理解经过验证在三元以上的情形也是正确的：

- 熵的链式法则：$H(X_1,\cdots,X_n)=\sum\limits_{i=1}^{n}H(X_i\mid X_1,\cdots,X_{i-1})$（一系列面积取并，等价于每次累加一个新面积去除已经计算过的所有面积）；
- 互信息的链式法则：$I(X_1,\cdots,X_n;Y)=\sum\limits_{i=1}^{n}I(X_i;Y\mid X_{i-1},\cdots,X_1)$（一系列面积与另一个面积取交，等价于每次累加一个面积与它的交去除所有已经计算过的部分）；
- 互信息与熵的转化：$I(X_1,\cdots,X_n;Y)=H(X_1,\cdots,X_n)-H(X_1,\cdots,X_n\mid Y)$（将$(X_1,\cdots,X_n)$看作一个随机向量）；

把$H(X\mid Y)\leq H(X)$中的$X,Y$看作随机向量推广到多元，可以验证不等式依然成立。那么基于熵的链式法则$H(X_1,\cdots,X_n)=\sum\limits_{i=1}^{n}H(X_i\mid X_1,\cdots,X_{i-1})$，可以得到以下不等式，称为The Independence Bound: 

$$
H(X_1,\cdots,X_n)\leq\sum\limits_{i=1}^{n}H(X_i)
$$

这直观上表明$n$个随机变量联合熵总是不超过各自熵的和。这种系统间的相互影响（重叠的信息）而造成的。如果$n$个变量全都互相独立，那么恰好取到等号。这个不等式可以看作信息不等式的一个推论。信息图中真正本质的不等关系只有信息不等式一个（而它的本质是Jensen不等式）。

> 同样的，基于$D(p||q)=\mathbb{E}_p\left[\log \dfrac{p(x)}{q(x)}\right]$，可以定义条件相对熵(Conditional Relative Entropy) $D(p(y\mid x)||q(y\mid x))=\mathbb{E}_{p(x,y)}\left[\log \dfrac{p(Y\mid X)}{q(Y\mid X)}\right] =\sum\limits_{x}\sum\limits_{y}p(x,y)\log \dfrac{p(y\mid x)}{q(y\mid x)}$。
>
> 对于$D(p(x,y)||q(x,y))$，会出现$\log \dfrac{p(x,y)}{q(x,y)}$一项，根据条件概率可以展开为$\log \dfrac{p(x)p(y\mid x)}{q(x)q(y\mid x)}=\log \dfrac{p(x)}{q(x)}+\log \dfrac{p(y\mid x)}{q(y\mid x)}$。因此$D(p(x,y)||q(x,y))=D(p(x)||q(x))+D(p(y\mid x)||q(y\mid x))$。这是相对熵的链式法则。

## 马尔科夫链

一般来说，根据链式法则，三个随机变量的分布满足$p(x,y,z)=p(x)p(y\mid x)p(z\mid x,y)$。假如我们发现分布可以进一步满足$p(x,y,z)=p(x)p(y\mid x)p(z\mid y)$，也即在$X,Y,Z$的联合分布中$Z$总是只依赖于$Y$而不依赖于$X$，就称这三个随机变量形成了马尔可夫链（超链接TODO，目前还没有）$X\to Y \to Z$。一个很常见的情形是，$Z=f(Y)$，此时自然有$X \to Y \to f(Y)$。

对于$X\to Y\to Z$，根据马尔可夫链定义，由$p(x,z\mid y)=\dfrac{p(x,y,z)}{p(y)} =\dfrac{p(x)p(y\mid x)p(z\mid y)}{p(y)} =\dfrac{p(x,y)p(z\mid y)}{p(y)}=p(x\mid y)p(z\mid y)$。这说明，马尔可夫链<u>等价于</u>在中间随机变量的条件概率意义下，前后的两个事件是独立的。而这样的定义是对称的，因此$X\to Y\to Z$一定同时意味着$Z\to Y \to X$.

对于马尔可夫链$X\to Y \to Z$，成立
$$
I(X;Y)\geq I(X;Z)
$$
这称为“数据处理不等式(Data-processing inequality)”。它表明，在马尔可夫链中相距更近的两个变量之间的关联一定比更远的变量更紧密。仅仅通过处理$Y$的数据来得到的变量$Z$不可能帮助我们获得更多信息。证明如下：由于$X\to Y\to Z$，因此在$Y$的条件下$X,Z$独立，那么有$I(X;Z\mid Y)=0$。根据链式法则，$I(X;Y,Z)=I(X;Z)+I(X; Y\mid Z)$，对称的也有$I(X;Y,Z)=I(X;Y)+I(X;Z\mid Y)=I(X;Y)$。因为$I(X;Y\mid Z)\geq 0$，因此$I(X;Z)\leq I(X;Y)$。

> 根据$I(X;Y)=H(X)-H(X\mid Y)$，$I(X;Z)=H(X)-H(X\mid Z)$，数据处理不等式也可以等价地写为$H(X\mid Y)\leq H(X\mid Z)$。这说明给定一个马尔可夫链上间隔越远的已知条件，对不确定性的约束效果更弱。

在马尔可夫链中，由于$I(X;Z\mid Y)$恒为0，因此我们不需要韦恩图中$(X\cap Z)\setminus Y$那一片区域，因此可以把韦恩图画成三个山峰的形式。多元的马尔可夫链的韦恩图也是类似的（要保证$X_1$和$X_n$相交）。

<div align=center><img src="../../image/markov_chain1.gif" alt="image-20240304165319733" style="zoom:50%;" /></div>

<div align=center><img src="../../image/markov_chain2.gif" alt="image-20240304165336326" style="zoom:50%;" /></div>

## 参考文献

[1] T.M. Cover & J.A. Thomas - *Elements of Information Theory*
[2] 程帆 - 上海交通大学2024春，信息论
[3] 3Blue1Brown - *How to invent entropy (Compression is Intelligence, part 1)*
